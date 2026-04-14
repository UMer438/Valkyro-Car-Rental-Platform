import { RevenueChart } from "@/components/admin/analytics/RevenueChart";
import { FleetStatusWidget } from "@/components/admin/analytics/FleetStatusWidget";
import { BookingStats } from "@/components/admin/bookings/BookingStats";
import { MaintenanceScheduler } from "@/components/admin/scheduler/MaintenanceScheduler";
import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export const dynamic = "force-dynamic";

type FleetStats = { available: number; booked: number; maintenance: number; total: number };
type RevenuePoint = { name: string; revenue: number };

	const getDashboardData = unstable_cache(
	    async (): Promise<{ fleetStats: FleetStats; revenueData: RevenuePoint[] }> => {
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

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        type RevenueRow = { day: Date; revenue: bigint | number | string | null };
        const revenueRows = await prisma.$queryRaw<RevenueRow[]>`
            SELECT date_trunc('day', "updatedAt") as day,
                   SUM("totalAmount") as revenue
            FROM "Booking"
            WHERE "status" IN ('CONFIRMED', 'COMPLETED')
              AND "updatedAt" >= ${sevenDaysAgo}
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
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toLocaleDateString("en-CA");
            const dayStr = d.toLocaleDateString("en-US", { weekday: "short" });
            revenueData.push({
                name: dayStr,
                revenue: revenueMap.get(key) || 0,
            });
        }

        return { fleetStats, revenueData };
	    },
	    ["admin-dashboard"],
	    { revalidate: 30, tags: ["cars", "bookings"] }
	);

export default async function AdminDashboardPage() {
    const { fleetStats, revenueData } = await getDashboardData();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Overview of your fleet performance and requests.</p>
            </div>

            <BookingStats />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <RevenueChart data={revenueData} />
                </div>
                <div>
                    <FleetStatusWidget {...fleetStats} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <MaintenanceScheduler />
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center text-slate-400">
                    <div className="text-center">
                        <p className="mb-2">Recent Activity Feed</p>
                        <span className="text-xs border px-2 py-1 rounded">Coming Soon</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
