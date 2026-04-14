import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { BookingsClient } from "@/components/bookings/BookingsClient";

export const dynamic = "force-dynamic";

export default async function CustomerBookingsPage() {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) redirect("/login");

    const bookings = await prisma.booking.findMany({
        where: { userId },
        select: {
            id: true,
            status: true,
            paymentStatus: true,
            paymentMethod: true,
            amountPaid: true,
            discount: true,
            driverFee: true,
            securityDeposit: true,
            bookingNumber: true,
            startDate: true,
            endDate: true,
            totalDays: true,
            baseRate: true,
            totalAmount: true,
            type: true,
            updatedAt: true,
            car: {
                select: {
                    make: true,
                    model: true,
                    year: true,
                    plateNumber: true,
                    imageUrl: true,
                },
            },
            user: {
                select: {
                    name: true,
                    email: true,
                    phone: true,
                },
            },
        },
        orderBy: { createdAt: "desc" }
    });

    return (
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <Navbar fixed />
            <div className="pt-24 pb-10 px-4">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Bookings</h1>
                        <p className="text-slate-500">Track the status of your rental requests.</p>
                    </div>

                    <BookingsClient bookings={bookings} />
                </div>
            </div>
        </main>
    );
}
