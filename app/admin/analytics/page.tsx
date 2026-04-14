import { RevenueChart } from "@/components/admin/analytics/RevenueChart";
import { FleetStatusWidget } from "@/components/admin/analytics/FleetStatusWidget";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, Car, CalendarCheck } from "lucide-react";
import { unstable_cache } from "next/cache";

export const dynamic = "force-dynamic";

type FleetStats = { available: number; booked: number; maintenance: number; total: number };
type RevenuePoint = { name: string; revenue: number };

	const getAnalyticsData = unstable_cache(
    async (): Promise<{
        fleetStats: FleetStats;
        categoryDist: { category: string; _count: { category: number } }[];
        revenueData: RevenuePoint[];
        totalBookings: number;
        completedBookings: number;
        totalLifetimeRevenue: number;
    }> => {
        const cars = await prisma.car.groupBy({
            by: ["status"],
            _count: {
                status: true,
            },
        });

        const fleetStats: FleetStats = { available: 0, booked: 0, maintenance: 0, total: 0 };
        cars.forEach((c) => {
            if (c.status === "AVAILABLE") fleetStats.available = c._count.status;
            if (c.status === "BOOKED") fleetStats.booked = c._count.status;
            if (c.status === "MAINTENANCE") fleetStats.maintenance = c._count.status;
            fleetStats.total += c._count.status;
        });

        const categoryDist = await prisma.car.groupBy({
            by: ["category"],
            _count: { category: true },
        });

        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
        fourteenDaysAgo.setHours(0, 0, 0, 0);

        type RevenueRow = { day: Date; revenue: bigint | number | string | null };
        const revenueRows = await prisma.$queryRaw<RevenueRow[]>`
            SELECT date_trunc('day', "updatedAt") as day,
                   SUM("totalAmount") as revenue
            FROM "Booking"
            WHERE "status" IN ('CONFIRMED', 'COMPLETED')
              AND "updatedAt" >= ${fourteenDaysAgo}
            GROUP BY day
            ORDER BY day ASC;
        `;

        const revenueMap = new Map<string, number>();
        revenueRows.forEach((row) => {
            const key = new Date(row.day).toLocaleDateString("en-CA");
            const value =
                typeof row.revenue === "bigint"
                    ? Number(row.revenue)
                    : typeof row.revenue === "string"
                        ? Number(row.revenue)
                        : row.revenue ?? 0;
            revenueMap.set(key, value);
        });

        const revenueData: RevenuePoint[] = [];
        for (let i = 13; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toLocaleDateString("en-CA");
            const name = d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
            revenueData.push({ name, revenue: revenueMap.get(key) || 0 });
        }

        const bookingCounts = await prisma.booking.groupBy({
            by: ["status"],
            _count: { _all: true },
        });
        const totalBookings = bookingCounts.reduce((acc, r) => acc + r._count._all, 0);
        const completedBookings =
            bookingCounts.find((r) => r.status === "COMPLETED")?._count._all ?? 0;

        const totalLifetimeRevenueAgg = await prisma.booking.aggregate({
            _sum: { totalAmount: true },
            where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
        });

        return {
            fleetStats,
            categoryDist: categoryDist.map((c) => ({
                category: String(c.category),
                _count: { category: c._count.category },
            })),
            revenueData,
            totalBookings,
            completedBookings,
            totalLifetimeRevenue: totalLifetimeRevenueAgg._sum.totalAmount || 0,
        };
	    },
	    ["admin-analytics"],
	    { revalidate: 30, tags: ["cars", "bookings"] }
	);

export default async function AnalyticsPage() {
    const {
        fleetStats,
        categoryDist,
        revenueData,
        totalBookings,
        completedBookings,
        totalLifetimeRevenue,
    } = await getAnalyticsData();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Analytics & Insights</h1>
                <p className="text-slate-500">Deep dive into your fleet and financial performance metrics.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Lifetime Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                            PKR {(totalLifetimeRevenue / 1000).toFixed(1)}K
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Accumulated from all time</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fulfillment Rate</CardTitle>
                        <CalendarCheck className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                            {totalBookings > 0 ? ((completedBookings / totalBookings) * 100).toFixed(0) : 0}%
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Percentage of completed trips</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fleet Utilization</CardTitle>
                        <Car className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">
                            {fleetStats.total > 0 ? ((fleetStats.booked / fleetStats.total) * 100).toFixed(0) : 0}%
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Cars currently on the road</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Fleet Size</CardTitle>
                        <BarChart3 className="h-4 w-4 text-slate-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">{fleetStats.total}</div>
                        <p className="text-xs text-slate-500 mt-1">Total managed vehicles</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RevenueChart data={revenueData} />
                <FleetStatusWidget {...fleetStats} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {categoryDist.map((cat) => (
                    <Card key={cat.category}>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                {cat.category}s
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold text-slate-900">{cat._count.category}</div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                                <div 
                                    className="bg-emerald-500 h-full rounded-full" 
                                    style={{ width: `${(cat._count.category / fleetStats.total) * 100}%` }}
                                />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
