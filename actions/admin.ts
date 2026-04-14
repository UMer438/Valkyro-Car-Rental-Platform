"use server"

import { checkAdminAccess } from "@/lib/admin-auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath, updateTag } from "next/cache"
import { z } from "zod"

const isDev = process.env.NODE_ENV !== "production"

export async function verifyDocuments(userId: string) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    await prisma.user.update({
        where: { id: userId },
        data: { verificationStatus: "VERIFIED" }
    })

    revalidatePath("/admin/bookings")
    revalidatePath("/admin/customers")
    updateTag("customers")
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

    const normalizedPaymentStatus = options?.paymentStatus
    const normalizedAmountPaid = (() => {
        const raw = typeof options?.amountPaid === "number" && Number.isFinite(options.amountPaid) ? Math.max(0, Math.floor(options.amountPaid)) : undefined
        if (!normalizedPaymentStatus) return raw
        if (normalizedPaymentStatus === "PAID") return finalTotal
        if (normalizedPaymentStatus === "UNPAID") return 0
        // PARTIAL
        if (raw === undefined) return 0
        return Math.min(raw, finalTotal)
    })()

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
                paymentStatus: normalizedPaymentStatus,
                paymentMethod: options?.paymentMethod,
                amountPaid: normalizedAmountPaid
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
    updateTag("cars")
    updateTag("bookings")
    return { success: "Booking approved" }
}

export async function updateBookingPayment(
    bookingId: string,
    data: {
        paymentStatus: "PAID" | "UNPAID" | "PARTIAL";
        paymentMethod?: "CASH" | "CARD" | "JAZZCASH" | "EASYPAISA";
        amountPaid?: number;
    }
) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    const schema = z.object({
        paymentStatus: z.enum(["PAID", "UNPAID", "PARTIAL"]),
        paymentMethod: z.enum(["CASH", "CARD", "JAZZCASH", "EASYPAISA"]).optional(),
        amountPaid: z.coerce.number().min(0).optional(),
    })

    const parsed = schema.safeParse(data)
    if (!parsed.success) return { error: "Invalid payment data" }

    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        select: { id: true, totalAmount: true }
    })
    if (!booking) return { error: "Booking not found" }

    const total = booking.totalAmount
    const status = parsed.data.paymentStatus
    const amountPaid = (() => {
        if (status === "PAID") return total
        if (status === "UNPAID") return 0
        const raw = parsed.data.amountPaid ?? 0
        const safe = Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0
        return Math.min(safe, total)
    })()

    await prisma.booking.update({
        where: { id: bookingId },
        data: {
            paymentStatus: status,
            paymentMethod: parsed.data.paymentMethod,
            amountPaid,
        },
    })

    revalidatePath("/admin/bookings")
    revalidatePath("/bookings")
    updateTag("bookings")
    return { success: true }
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
    updateTag("cars")
    updateTag("bookings")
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
    updateTag("customers")
}

export async function unblockUser(userId: string) {
    const isAdmin = await checkAdminAccess()
    if (!isAdmin) return { error: "Unauthorized" }

    await prisma.user.update({
        where: { id: userId },
        data: { isBlocked: false }
    })
    revalidatePath("/admin/customers")
    updateTag("customers")
}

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
        const categoryMap: Record<string, "ECONOMY" | "SEDAN" | "SUV" | "LUXURY"> = {
            "Economy": "ECONOMY",
            "Sedan": "SEDAN",
            "SUV": "SUV",
            "Luxury": "LUXURY"
        };

        if (isDev) console.log("Creating car with data:", data);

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
        updateTag("cars")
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
        updateTag("cars")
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
        revalidatePath("/admin/bookings");
        revalidatePath("/bookings");
        updateTag("cars")
        updateTag("bookings")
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
        updateTag("cars")
        return { success: true };
    } catch (error) {
        console.error("Failed to update car details:", error);
        return { error: "Failed to update car details" };
    }
}

export async function scheduleCarMaintenance(
    carId: string,
    data: {
        dueAt: string;
        reason: string;
        urgency: "LOW" | "MEDIUM" | "HIGH";
    }
) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    const schema = z.object({
        dueAt: z.string().min(1),
        reason: z.string().min(2).max(200),
        urgency: z.enum(["LOW", "MEDIUM", "HIGH"]),
    });
    const parsed = schema.safeParse(data);
    if (!parsed.success) return { error: "Invalid maintenance data" };

    const dueDate = new Date(parsed.data.dueAt);
    if (Number.isNaN(dueDate.getTime())) return { error: "Invalid maintenance date" };

    const car = await prisma.car.findUnique({
        where: { id: carId },
        select: { id: true }
    });
    if (!car) return { error: "Car not found" };

    await prisma.car.update({
        where: { id: carId },
        data: {
            maintenanceDueAt: dueDate,
            maintenanceReason: parsed.data.reason,
            maintenanceUrgency: parsed.data.urgency,
        }
    });

    revalidatePath("/admin");
    revalidatePath("/admin/fleet");
    updateTag("cars");
    return { success: true };
}

export async function startCarMaintenance(
    carId: string,
    data?: {
        reason?: string;
        urgency?: "LOW" | "MEDIUM" | "HIGH";
    }
) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    const car = await prisma.car.findUnique({
        where: { id: carId },
        select: { id: true, status: true, maintenanceDueAt: true }
    });
    if (!car) return { error: "Car not found" };
    if (car.status === "BOOKED") return { error: "Car is currently booked" };

    const reason = data?.reason?.trim();
    await prisma.car.update({
        where: { id: carId },
        data: {
            status: "MAINTENANCE",
            maintenanceStartedAt: new Date(),
            maintenanceCompletedAt: null,
            ...(reason ? { maintenanceReason: reason } : {}),
            ...(data?.urgency ? { maintenanceUrgency: data.urgency } : {}),
        }
    });

    revalidatePath("/admin");
    revalidatePath("/admin/fleet");
    updateTag("cars");
    return { success: true };
}

export async function completeCarMaintenance(carId: string) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    const car = await prisma.car.findUnique({
        where: { id: carId },
        select: { id: true, status: true }
    });
    if (!car) return { error: "Car not found" };
    if (car.status === "BOOKED") return { error: "Car is currently booked" };

    await prisma.car.update({
        where: { id: carId },
        data: {
            status: "AVAILABLE",
            maintenanceCompletedAt: new Date(),
            maintenanceStartedAt: null,
            maintenanceDueAt: null,
            maintenanceReason: null,
            maintenanceUrgency: null,
        }
    });

    revalidatePath("/admin");
    revalidatePath("/admin/fleet");
    updateTag("cars");
    return { success: true };
}

export async function getAdminCarsList() {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    const cars = await prisma.car.findMany({
        select: {
            id: true,
            make: true,
            model: true,
            plateNumber: true,
            status: true,
        },
        orderBy: { createdAt: "desc" },
        take: 200,
    });

    return { cars };
}

type MaintenanceUrgency = "LOW" | "MEDIUM" | "HIGH";

export async function getUpcomingMaintenanceList(limit: number = 10) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return { error: "Unauthorized" };

    const now = new Date();
    const horizon = new Date(now);
    horizon.setDate(horizon.getDate() + 30);

    const cars = await prisma.car.findMany({
        where: {
            OR: [
                { status: "MAINTENANCE" },
                { maintenanceDueAt: { not: null, lte: horizon } },
            ],
        },
        select: {
            id: true,
            make: true,
            model: true,
            plateNumber: true,
            status: true,
            maintenanceDueAt: true,
            maintenanceReason: true,
            maintenanceUrgency: true,
            maintenanceStartedAt: true,
        },
        take: 200,
    });

    const urgencyRank: Record<MaintenanceUrgency, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

    const items = cars
        .map((c) => ({
            carId: c.id,
            carLabel: `${c.make} ${c.model} (${c.plateNumber})`,
            make: c.make,
            model: c.model,
            plateNumber: c.plateNumber,
            status: c.status,
            dueAt: c.maintenanceDueAt ? c.maintenanceDueAt.toISOString() : null,
            startedAt: c.maintenanceStartedAt ? c.maintenanceStartedAt.toISOString() : null,
            reason: c.maintenanceReason,
            urgency: c.maintenanceUrgency as MaintenanceUrgency | null,
        }))
        .sort((a, b) => {
            // In-progress maintenance first
            const aIn = a.status === "MAINTENANCE" ? 0 : 1;
            const bIn = b.status === "MAINTENANCE" ? 0 : 1;
            if (aIn !== bIn) return aIn - bIn;

            // Then by due date (soonest first)
            const aDue = a.dueAt ? new Date(a.dueAt).getTime() : Number.POSITIVE_INFINITY;
            const bDue = b.dueAt ? new Date(b.dueAt).getTime() : Number.POSITIVE_INFINITY;
            if (aDue !== bDue) return aDue - bDue;

            // Then by urgency
            const aUrg = a.urgency ? urgencyRank[a.urgency] : 999;
            const bUrg = b.urgency ? urgencyRank[b.urgency] : 999;
            return aUrg - bUrg;
        })
        .slice(0, limit);

    return { items, horizonDays: 30 };
}
