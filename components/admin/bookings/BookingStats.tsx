import { ArrowUpRight, CalendarCheck, Clock, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const getBookingStats = unstable_cache(
    async () => {
        const revenueResult = await prisma.booking.aggregate({
            _sum: { totalAmount: true },
            where: {
                status: { in: ['CONFIRMED', 'COMPLETED'] }
            }
        });
        const totalRevenue = revenueResult._sum.totalAmount || 0;

        const pendingRequests = await prisma.booking.count({
            where: { status: 'PENDING' }
        });

        const activeRentals = await prisma.booking.count({
            where: { status: 'CONFIRMED' }
        });

        const cancelledBookings = await prisma.booking.count({
            where: { status: { in: ['CANCELLED', 'REJECTED'] } }
        });

        return { totalRevenue, pendingRequests, activeRentals, cancelledBookings };
    },
    ["admin-booking-stats"],
    { revalidate: 10, tags: ["bookings"] }
);

export async function BookingStats() {
    const { totalRevenue, pendingRequests, activeRentals, cancelledBookings } =
        await getBookingStats();

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between text-slate-900">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">Total Revenue</h3>
                    <div className="mt-2 text-2xl font-bold text-slate-900">PKR {(totalRevenue / 1000).toFixed(1)}K</div>
                    <div className="text-xs text-green-600 flex items-center mt-1">
                        <ArrowUpRight className="w-3 h-3 mr-1" /> +12% from last month
                    </div>
                </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">Pending Requests</h3>
                    <div className="mt-2 text-2xl font-bold text-slate-900">{pendingRequests}</div>
                    <div className="text-xs text-slate-500 flex items-center mt-1">
                        Requires attention
                    </div>
                </div>
                <div className="h-10 w-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-yellow-600" />
                </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">Active Rentals</h3>
                    <div className="mt-2 text-2xl font-bold text-slate-900">{activeRentals}</div>
                    <div className="text-xs text-slate-500 flex items-center mt-1">
                        Currently on road
                    </div>
                </div>
                <div className="h-10 w-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <CalendarCheck className="w-5 h-5 text-emerald-600" />
                </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">Cancelled</h3>
                    <div className="mt-2 text-2xl font-bold text-slate-900">{cancelledBookings}</div>
                    <div className="text-xs text-red-600 flex items-center mt-1">
                        -2% from last month
                    </div>
                </div>
                <div className="h-10 w-10 bg-red-50 rounded-lg flex items-center justify-center">
                    <XCircle className="w-5 h-5 text-red-600" />
                </div>
            </div>
        </div>
    )
}
