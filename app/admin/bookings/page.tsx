import { prisma } from "@/lib/prisma";
import { BookingListClient } from "@/components/admin/bookings/BookingListClient";
import { Booking, BookingStatus } from "@/types/booking";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";


export default async function AdminBookingsPage() {
    const session = await auth();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((session?.user as any)?.role !== "ADMIN") return redirect("/");
    const dbBookings = await prisma.booking.findMany({
        include: {
            user: true,
            car: true
        },
        orderBy: { createdAt: 'desc' }
    });

    const bookings: Booking[] = dbBookings.map(b => ({
        id: b.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        bookingNumber: (b as any).bookingNumber,
        customer: {
            id: b.user.id,
            name: b.user.name || "Unknown",
            image: b.user.image || "",
            phone: b.user.phone || "+92 300 1234567",
            email: b.user.email || "",
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            serialNumber: (b.user as any).serialNumber,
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
        startDate: b.startDate.toISOString(),
        endDate: b.endDate.toISOString(),
        status: b.status as BookingStatus,
        totalAmount: b.totalAmount,
        type: b.type as "SELF_DRIVE" | "WITH_DRIVER",
        createdAt: b.createdAt.toISOString()
    }));

    return (
        <BookingListClient bookings={bookings} />
    )
}
