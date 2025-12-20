import { RevenueChart } from "@/components/admin/analytics/RevenueChart";
import { FleetStatusWidget } from "@/components/admin/analytics/FleetStatusWidget";
import { BookingStats } from "@/components/admin/bookings/BookingStats";
import { MaintenanceScheduler } from "@/components/admin/scheduler/MaintenanceScheduler";

export default function AdminDashboardPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Overview of your fleet performance and requests.</p>
            </div>

            <BookingStats />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <RevenueChart />
                </div>
                <div>
                    <FleetStatusWidget />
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
