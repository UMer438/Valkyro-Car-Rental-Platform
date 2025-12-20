"use server"

import { checkAdminAccess } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function verifyDocuments(userId: string) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    await prisma.user.update({
        where: { id: userId },
        data: { verificationStatus: "VERIFIED" }
    })

    revalidatePath("/admin/bookings")
    return { success: "User verified" }
}

export async function approveBooking(bookingId: string, options?: {
    discount?: number,
    driverName?: string,
    driverId?: string,
    paymentStatus?: "PAID" | "UNPAID" | "PARTIAL",
    paymentMethod?: "CASH" | "CARD" | "JAZZCASH" | "EASYPAISA",
    amountPaid?: number
}) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } })
    if (!booking) return { error: "Booking not found" }

    // Check car availability again
    const car = await prisma.car.findUnique({ where: { id: booking.carId } })
    if (car?.status !== "AVAILABLE") {
        return { error: "Car is no longer available" }
    }

    // Calculate final amount
    const discountAmount = options?.discount || 0
    const finalTotal = Math.max(0, booking.totalAmount - discountAmount)

    // Transaction: Approve Booking + Lock Car + Save Details
    await prisma.$transaction([
        prisma.booking.update({
            where: { id: bookingId },
            data: {
                status: "CONFIRMED",
                discount: discountAmount,
                totalAmount: finalTotal, // Update total with discount applied
                assignedDriverName: options?.driverName,
                assignedDriverId: options?.driverId,
                paymentStatus: options?.paymentStatus,
                paymentMethod: options?.paymentMethod,
                amountPaid: options?.amountPaid
            }
        }),
        prisma.car.update({
            where: { id: booking.carId },
            data: { status: "BOOKED" }
        })
    ])

    revalidatePath("/admin/bookings")
    revalidatePath("/admin/fleet")
    revalidatePath("/bookings") // Update customer view
    return { success: "Booking approved" }
}

export async function rejectBooking(bookingId: string) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } })
    if (!booking) return { error: "Booking not found" }

    await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "REJECTED" }
    })

    // If car was somehow booked by this transaction, should we free it? 
    // Usually PENDING bookings don't lock the car status, only CONFIRMED ones do.
    // If we are rejecting a CONFIRMED booking, we should set Car to AVAILABLE.
    if (booking.status === "CONFIRMED") {
        await prisma.car.update({
            where: { id: booking.carId },
            data: { status: "AVAILABLE" }
        })
    }

    revalidatePath("/admin/bookings")
    revalidatePath("/bookings") // Update customer view
    return { success: "Booking rejected" }
}

export async function blockUser(userId: string) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    await prisma.user.update({
        where: { id: userId },
        data: { isBlocked: true }
    })
    revalidatePath("/admin/customers")
}

export async function unblockUser(userId: string) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    await prisma.user.update({
        where: { id: userId },
        data: { isBlocked: false }
    })
    revalidatePath("/admin/customers")
}

// Car Creation
import { z } from "zod"

const carSchema = z.object({
    make: z.string().min(2),
    model: z.string().min(2),
    year: z.coerce.number().min(2000),
    category: z.enum(["Economy", "Sedan", "SUV", "Luxury"]),
    transmission: z.enum(["Automatic", "Manual"]),
    fuelType: z.enum(["Petrol", "Diesel", "Hybrid", "Electric"]).optional(),
    seats: z.coerce.number().min(2),
    plateNumber: z.string().min(5),
    rateSelfDrive: z.coerce.number().min(0),
    rateWithDriver: z.coerce.number().min(0),
    imageUrl: z.string().url(),
});

export async function createCar(formData: FormData) {
    const result = await checkAdminAccess();
    if (!result) return { error: "Unauthorized" };

    const rawData = {
        make: formData.get("make"),
        model: formData.get("model"),
        year: formData.get("year"),
        category: formData.get("category"),
        transmission: formData.get("transmission"),
        fuelType: formData.get("fuelType") || "Petrol",
        seats: formData.get("seats"),
        plateNumber: formData.get("plateNumber"),
        rateSelfDrive: formData.get("rateSelfDrive"),
        rateWithDriver: formData.get("rateWithDriver"),
        imageUrl: formData.get("imageUrl"),
    };

    const validation = carSchema.safeParse(rawData);

    if (!validation.success) {
        console.error(validation.error);
        return { error: "Validation failed" };
    }

    const { data } = validation;

    try {
        // Map form values to Prisma Enums
        // Zod ensures input is "Economy" | "Sedan" | ...
        // Prisma expects "ECONOMY" | "SEDAN" | ...
        const categoryMap: Record<string, "ECONOMY" | "SEDAN" | "SUV" | "LUXURY"> = {
            "Economy": "ECONOMY",
            "Sedan": "SEDAN",
            "SUV": "SUV",
            "Luxury": "LUXURY"
        };

        // Ensure transmission is uppercase if Prisma expects it (it's string in schema, but usually uppercase in conventions)
        // In schema: transmission String. So it's just a string.

        console.log("Creating car with data:", data);

        await prisma.car.create({
            data: {
                make: data.make,
                model: data.model,
                year: data.year,
                // Use explicit map to avoid any ambiguity
                category: categoryMap[data.category],
                transmission: data.transmission,
                fuelType: data.fuelType,
                seats: data.seats,
                plateNumber: data.plateNumber,
                rateSelfDrive: data.rateSelfDrive,
                rateWithDriver: data.rateWithDriver,
                imageUrl: data.imageUrl,
                status: "AVAILABLE",
            },
        });
        revalidatePath("/admin/fleet")
        return { success: true };
    } catch (error) {
        console.error("Failed to create car (Detailed):", error);
        // Cast error to check for specific Prisma codes if needed
        return { error: "Failed to create car. See console for details." };
    }
}

export async function updateCarStatus(carId: string, status: "AVAILABLE" | "MAINTENANCE" | "BOOKED") {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    try {
        await prisma.car.update({
            where: { id: carId },
            data: { status },
        });
        revalidatePath("/admin/fleet");
        return { success: true };
    } catch (error) {
        console.error("Failed to update car status:", error);
        return { error: "Failed to update status" };
    }
}

export async function deleteCar(carId: string) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    try {
        // 1. Check for active bookings (CONFIRMED or PENDING) to warn user?
        // Or just force delete everything. Let's force delete to fulfill "Delete" request.

        // Transaction: Delete usage history first, then the car
        await prisma.$transaction([
            prisma.booking.deleteMany({
                where: { carId: carId }
            }),
            prisma.car.delete({
                where: { id: carId }
            })
        ]);

        revalidatePath("/admin/fleet");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete car:", error);
        return { error: "Failed to delete car. Database error." };
    }
}

export async function updateCarDetails(carId: string, data: { rateSelfDrive?: number, rateWithDriver?: number, imageUrl?: string }) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    // Validate Inputs
    // Prisma expects Int for rates.
    const safeRateSelf = data.rateSelfDrive && !isNaN(data.rateSelfDrive) ? Math.round(data.rateSelfDrive) : undefined;
    const safeRateDriver = data.rateWithDriver && !isNaN(data.rateWithDriver) ? Math.round(data.rateWithDriver) : undefined;

    try {
        await prisma.car.update({
            where: { id: carId },
            data: {
                ...(safeRateSelf !== undefined && { rateSelfDrive: safeRateSelf }),
                ...(safeRateDriver !== undefined && { rateWithDriver: safeRateDriver }),
                ...(data.imageUrl && { imageUrl: data.imageUrl })
            }
        });
        revalidatePath("/admin/fleet");
        return { success: true };
    } catch (error) {
        console.error("Failed to update car details:", error);
        return { error: "Failed to update car details" };
    }
}
