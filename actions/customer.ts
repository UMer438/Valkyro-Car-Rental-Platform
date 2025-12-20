"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { BookingType } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import bcrypt from "bcryptjs"

const RegisterSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
})

export async function registerUser(formData: z.infer<typeof RegisterSchema>) {
    const validatedFields = RegisterSchema.safeParse(formData)

    if (!validatedFields.success) {
        return { error: "Invalid fields" }
    }

    const { email, password, name } = validatedFields.data

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) return { error: "Email already in use" }

    const hashedPassword = await bcrypt.hash(password, 10)

    await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            name,
            role: "CUSTOMER",
        }
    })

    return { success: "Account created!" }
}

const BookingSchema = z.object({
    carId: z.string(),
    startDate: z.string(), // ISO String
    endDate: z.string(),
    type: z.enum(["SELF_DRIVE", "WITH_DRIVER"]),
    paymentMethod: z.enum(["JAZZCASH", "EASYPAISA", "CARD", "CASH"]).optional(),
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createBooking(data: any) {
    const session = await auth()

    // Check for user ID instead of email (since email checks fail for username-only users)
    const userId = session?.user?.id;

    if (!session || !userId) {
        return { error: "You must be logged in to book" }
    }

    const validatedFields = BookingSchema.safeParse(data)
    if (!validatedFields.success) {
        console.error("Validation Error:", validatedFields.error.flatten());
        return { error: "Invalid booking data: " + JSON.stringify(validatedFields.error.flatten()) }
    }

    const { carId, startDate, endDate, type, paymentMethod } = validatedFields.data
    const start = new Date(startDate)
    const end = new Date(endDate)
    const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))

    // Fetch Car for Pricing
    const car = await prisma.car.findUnique({ where: { id: carId } })
    if (!car) return { error: "Car not found" }
    if (car.status !== "AVAILABLE") return { error: "Car is not available (Status: " + car.status + ")" }

    // Calculate Rates
    const baseRate = type === "WITH_DRIVER" ? car.rateWithDriver : car.rateSelfDrive
    const rentalCost = baseRate * totalDays
    const driverFee = type === "WITH_DRIVER" ? 2000 * totalDays : 0
    // Security Deposit: 50,000 if Self Drive
    const securityDeposit = type === "SELF_DRIVE" ? 50000 : 0

    const totalAmount = rentalCost + driverFee + securityDeposit

    // DB Transaction
    try {
        // Log payload for debugging
        console.log("Creating booking with payload:", {
            userId, carId: car.id, startDate: start, endDate: end, totalAmount, paymentMethod
        });

        const booking = await prisma.booking.create({
            data: {
                user: { connect: { id: userId } },
                car: { connect: { id: car.id } },
                startDate: start,
                endDate: end,
                totalDays,
                type: type as BookingType,
                baseRate,
                driverFee,
                securityDeposit,
                totalAmount,
                status: "PENDING",
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                paymentMethod: (paymentMethod || "CASH") as any
            }
        })

        revalidatePath("/bookings")
        revalidatePath("/admin/bookings")
        return { success: "Booking request submitted!", bookingId: booking.id }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error("Prisma Booking Create Error:", error)
        // Return the actual error message for debugging
        return { error: `Database Error: ${error.message}` }
    }
}

export async function getBookingStatus(bookingId: string) {
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            select: { status: true, id: true, paymentStatus: true }
        });
        if (!booking) return { error: "Not found" };
        return {
            status: booking.status,
            paymentStatus: booking.paymentStatus ?? "UNPAID"
        };
    } catch {
        return { error: "Failed to fetch status" };
    }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getCustomerBookings(userId: string): Promise<any> {
    try {
        const bookings = await prisma.booking.findMany({
            where: { userId: userId },
            select: {
                id: true,
                status: true,
                paymentStatus: true,
                bookingNumber: true,
                startDate: true,
                endDate: true,
                totalAmount: true,
                car: {
                    select: {
                        make: true,
                        model: true,
                        year: true,
                        imageUrl: true,
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
        return { bookings };
    } catch {
        return { error: "Failed to fetch details" };
    }
}

export async function getBookingDetails(bookingId: string) {
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { car: true, user: true }
        });
        return booking ? { booking } : { error: "Not found" };
    } catch {
        return { error: "Failed to fetch booking details" };
    }
}
// ... existing imports ...

// Document Verification Schema
const VerificationSchema = z.object({
    cnicFront: z.string().url(),
    cnicBack: z.string().url(),
    licenseFront: z.string().url(),
})

export async function submitVerificationDocs(data: z.infer<typeof VerificationSchema>) {
    const session = await auth()
    // Support ID check as fallback
    const userId = session?.user?.id;

    if (!session || (!session.user?.email && !userId)) {
        return { error: "Unauthorized" }
    }

    const validated = VerificationSchema.safeParse(data)
    if (!validated.success) return { error: "Invalid documents" }

    try {
        await prisma.user.update({
            where: userId ? { id: userId } : { email: session.user?.email ?? undefined },
            data: {
                cnicFront: validated.data.cnicFront,
                cnicBack: validated.data.cnicBack,
                licenseFront: validated.data.licenseFront,
                verificationStatus: "PENDING"
            }
        })
        return { success: "Documents submitted successfully" }
    } catch (error) {
        console.error("Verification Submision Error:", error)
        return { error: "Failed to submit documents" }
    }
}
// Polling mechanism for Booking Notifications
export async function getLatestBookingUpdates(lastChecked: number) {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) return { updates: [] };

    try {
        const lastCheckedDate = new Date(lastChecked);

        // Find bookings updated SINCE the last check
        const updates = await prisma.booking.findMany({
            where: {
                userId: userId,
                updatedAt: {
                    gt: lastCheckedDate
                },
                // Only notify for final states or important changes
                status: {
                    in: ["CONFIRMED", "REJECTED", "CANCELLED"]
                }
            },
            select: {
                id: true,
                status: true,
                bookingNumber: true,
                car: {
                    select: {
                        make: true,
                        model: true
                    }
                }
            },
            orderBy: {
                updatedAt: 'desc'
            }
        });

        // Debug log
        if (updates.length > 0) {
            console.log(`Found ${updates.length} updates for user ${userId} since ${lastCheckedDate.toISOString()}`);
        }

        return { updates };
    } catch (error) {
        console.error("Polling Error:", error);
        return { updates: [] };
    }
}
