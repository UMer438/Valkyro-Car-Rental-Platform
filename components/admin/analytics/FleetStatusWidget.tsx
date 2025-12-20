"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

const data = [
    { name: "Available", value: 12, color: "#10b981" }, // Emerald 500
    { name: "Booked", value: 8, color: "#3b82f6" },    // Blue 500
    { name: "Maintenance", value: 3, color: "#ef4444" }, // Red 500
]

export function FleetStatusWidget() {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 text-slate-900">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Fleet Status</h3>
                <p className="text-sm text-slate-500">Current distribution of 23 vehicles</p>
            </div>
            <div className="h-[300px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            innerRadius={80}
                            outerRadius={110}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center Text overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-bold text-slate-900">23</span>
                    <span className="text-xs text-slate-500 uppercase font-medium tracking-wide">Total Cars</span>
                </div>
            </div>
            <div className="flex justify-center gap-6 mt-2">
                {data.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm text-slate-600 font-medium">{item.name}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
