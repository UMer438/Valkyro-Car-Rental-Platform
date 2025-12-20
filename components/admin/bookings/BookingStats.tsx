import { ArrowUpRight, CalendarCheck, Clock, XCircle } from "lucide-react";

export function BookingStats() {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between text-slate-900">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">Total Revenue</h3>
                    <div className="mt-2 text-2xl font-bold text-slate-900">PKR 450K</div>
                    <div className="text-xs text-green-600 flex items-center mt-1">
                        <ArrowUpRight className="w-3 h-3 mr-1" /> +12% from last month
                    </div>
                </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
                <div>
                    <h3 className="text-sm font-medium text-slate-500">Pending Requests</h3>
                    <div className="mt-2 text-2xl font-bold text-slate-900">3</div>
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
                    <div className="mt-2 text-2xl font-bold text-slate-900">8</div>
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
                    <div className="mt-2 text-2xl font-bold text-slate-900">12</div>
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
