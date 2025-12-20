"use client"

import { Wrench, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const TASKS = [
    { id: 1, car: "Honda Civic RS (LEC-22-1122)", service: "Oil Change", date: "Today", urgency: "HIGH" },
    { id: 2, car: "Toyota Fortuner (LEB-21-9988)", service: "Brake Inspection", date: "Tomorrow", urgency: "MEDIUM" },
    { id: 3, car: "Kia Sportage (LEK-22-3344)", service: "Tire Rotation", date: "Dec 12", urgency: "LOW" },
]

export function MaintenanceScheduler() {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-full text-slate-900">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900">Upcoming Maintenance</h3>
                    <p className="text-sm text-slate-500">3 vehicles due for service</p>
                </div>
                <Button variant="outline" size="sm">View Schedule</Button>
            </div>

            <div className="space-y-4">
                {TASKS.map((task) => (
                    <div key={task.id} className="flex items-start gap-4 p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors group">
                        <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm">
                            <Wrench className={`w-5 h-5 ${task.urgency === "HIGH" ? "text-red-500" :
                                task.urgency === "MEDIUM" ? "text-yellow-500" : "text-blue-500"
                                }`} />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <h4 className="font-medium text-slate-900 text-sm">{task.car}</h4>
                                <span className="text-xs font-semibold text-slate-500">{task.date}</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{task.service}</p>
                        </div>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            <CheckCircle2 className="w-5 h-5" />
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    )
}
