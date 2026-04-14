import { prisma } from "@/lib/prisma";
import { BookingListClient } from "@/components/admin/bookings/BookingListClient";
import { BookingStats } from "@/components/admin/bookings/BookingStats";
import type { Booking, BookingStatus } from "@/types/booking";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { unstable_cache } from "next/cache";

export const dynamic = "force-dynamic";

const getAdminBookings = unstable_cache(
    async () =>
        prisma.booking.findMany({
            select: {
                id: true,
                bookingNumber: true,
                startDate: true,
                endDate: true,
                totalDays: true,
                status: true,
                totalAmount: true,
                type: true,
                createdAt: true,
                paymentStatus: true,
                paymentMethod: true,
                amountPaid: true,
                driverFee: true,
                securityDeposit: true,
                discount: true,
                assignedDriverId: true,
                assignedDriverName: true,
                user: {
                    select: {
                        id: true,
                        serialNumber: true,
                        name: true,
                        image: true,
                        phone: true,
                        email: true,
                        username: true,
                        verificationStatus: true,
                        cnicFront: true,
                        cnicBack: true,
                        licenseFront: true,
                        licenseBack: true,
                    },
                },
                car: {
                    select: {
                        id: true,
                        make: true,
                        model: true,
                        plateNumber: true,
                        imageUrl: true,
                        year: true,
                        category: true,
                        transmission: true,
                        fuelType: true,
                        seats: true,
                        rateSelfDrive: true,
                        rateWithDriver: true,
                        status: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        }),
    ["admin-bookings"],
    { revalidate: 10, tags: ["bookings"] }
);

export default async function AdminBookingsPage() {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") return redirect("/");

    const dbBookings = await getAdminBookings();

    const toIsoString = (value: unknown) => {
        const d = value instanceof Date ? value : new Date(typeof value === "string" || typeof value === "number" ? value : String(value));
        return Number.isNaN(d.getTime()) ? "" : d.toISOString();
    };

    const bookings: Booking[] = dbBookings.map(b => ({
        id: b.id,
        bookingNumber: b.bookingNumber,
        customer: {
            id: b.user.id,
            name: b.user.name || "Unknown",
            avatar: b.user.image || "",
            phone: b.user.phone || "+92 300 1234567",
            email: b.user.email || "",
            serialNumber: b.user.serialNumber,
            verificationStatus: b.user.verificationStatus as "PENDING" | "VERIFIED" | "REJECTED" | "NOT_SUBMITTED",
            cnicFront: b.user.cnicFront || undefined,
            cnicBack: b.user.cnicBack || undefined,
            licenseFront: b.user.licenseFront || undefined,
            licenseBack: b.user.licenseBack || undefined
        },
        car: {
            id: b.car.id,
            make: b.car.make,
            model: b.car.model,
            plateNumber: b.car.plateNumber,
            image: b.car.imageUrl,
            // Defaults to satisfy Car interface if these aren't joined or fetched
            year: b.car.year,
            category: b.car.category,
            transmission: b.car.transmission,
            fuelType: b.car.fuelType || "Petrol",
            seats: b.car.seats || 4,
            pricePerDay: b.car.rateSelfDrive,
            status: b.car.status,
            rates: {
                selfDrive: b.car.rateSelfDrive,
                withDriver: b.car.rateWithDriver
            }
        },
        startDate: toIsoString(b.startDate),
        endDate: toIsoString(b.endDate),
        totalDays: b.totalDays,
        status: b.status as BookingStatus,
        paymentStatus: b.paymentStatus,
        paymentMethod: b.paymentMethod ?? undefined,
        amountPaid: b.amountPaid,
        driverId: b.assignedDriverId ?? undefined,
        driverFee: b.driverFee,
        securityDeposit: b.securityDeposit,
        discount: b.discount,
        totalAmount: b.totalAmount,
        type: b.type as "SELF_DRIVE" | "WITH_DRIVER",
        createdAt: toIsoString(b.createdAt)
    }));

    return (
        <div className="space-y-6">
            <BookingStats />
            <BookingListClient bookings={bookings} />
        </div>
    )
}
