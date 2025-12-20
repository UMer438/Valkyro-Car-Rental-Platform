import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { BookingsClient } from "@/components/bookings/BookingsClient";

export default async function CustomerBookingsPage() {
    const session = await auth();
    // Use user ID check since email might be optional/missing
    const userId = (session?.user as unknown as { id: string })?.id;

    if (!userId) redirect("/login");

    const bookings = await prisma.booking.findMany({
        where: { userId: userId },
        include: { car: true, user: true },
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
