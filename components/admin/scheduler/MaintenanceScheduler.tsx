"use client"

import { useEffect, useMemo, useState } from "react"
import { Wrench, CheckCircle2, Play, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { completeCarMaintenance, scheduleCarMaintenance, startCarMaintenance, getAdminCarsList, getUpcomingMaintenanceList } from "@/actions/admin"

type CarOption = {
    id: string
    make: string
    model: string
    plateNumber: string
    status: "AVAILABLE" | "BOOKED" | "MAINTENANCE"
}

type MaintenanceItem = {
    carId: string
    carLabel: string
    status: "AVAILABLE" | "BOOKED" | "MAINTENANCE"
    dueAt: string | null
    startedAt: string | null
    reason: string | null
    urgency: "LOW" | "MEDIUM" | "HIGH" | null
}

const urgencyColor = (u: MaintenanceItem["urgency"]) => {
    if (u === "HIGH") return "text-red-500"
    if (u === "MEDIUM") return "text-yellow-500"
    return "text-blue-500"
}

const humanDate = (iso: string | null) => {
    if (!iso) return null
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return null
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

export function MaintenanceScheduler() {
    const [items, setItems] = useState<MaintenanceItem[]>([])
    const [cars, setCars] = useState<CarOption[]>([])
    const [loading, setLoading] = useState(false)
    const [loadError, setLoadError] = useState<string | null>(null)

    const [open, setOpen] = useState(false)
    const [carId, setCarId] = useState<string>("")
    const [reason, setReason] = useState("Oil change")
    const [urgency, setUrgency] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM")
    const [dueAt, setDueAt] = useState<string>(() => new Date().toISOString().slice(0, 10))
    const [startNow, setStartNow] = useState<"YES" | "NO">("YES")

    const statsLabel = useMemo(() => {
        if (items.length === 0) return "No upcoming maintenance"
        const inProgress = items.filter((x) => x.status === "MAINTENANCE").length
        const scheduled = items.filter((x) => x.status !== "MAINTENANCE").length
        if (inProgress && scheduled) return `${inProgress} in progress • ${scheduled} scheduled`
        if (inProgress) return `${inProgress} in progress`
        return `${scheduled} scheduled`
    }, [items])

    const load = async () => {
        setLoading(true)
        setLoadError(null)
        try {
            const carsRes = await getAdminCarsList()
            if (carsRes && !carsRes.error) {
                setCars(carsRes.cars || [])
            } else {
                setCars([])
                setLoadError(carsRes?.error || "Unable to load cars.")
            }

            const upcomingRes = await getUpcomingMaintenanceList(10)
            if (upcomingRes && !upcomingRes.error) {
                setItems(upcomingRes.items || [])
            } else {
                setItems([])
                setLoadError(upcomingRes?.error || "Unable to load upcoming maintenance.")
            }
        } catch (e) {
            const msg = e instanceof Error ? e.message : "Failed to load maintenance"
            setLoadError(msg)
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        load()
    }, [])

    const onSchedule = async () => {
        if (!carId) {
            toast.error("Select a car")
            return
        }
        if (!reason.trim()) {
            toast.error("Enter a maintenance reason")
            return
        }

        try {
            const scheduleRes = await scheduleCarMaintenance(carId, {
                dueAt,
                reason: reason.trim(),
                urgency,
            })
            if (scheduleRes && "error" in scheduleRes) {
                toast.error(scheduleRes.error)
                return
            }

            if (startNow === "YES") {
                const startRes = await startCarMaintenance(carId, { reason: reason.trim(), urgency })
                if (startRes && "error" in startRes) {
                    toast.error(startRes.error)
                    return
                }
            }

            toast.success(startNow === "YES" ? "Car moved to maintenance" : "Maintenance scheduled")
            setOpen(false)
            await load()
        } catch (e) {
            const msg = e instanceof Error ? e.message : "Failed to schedule"
            toast.error(msg)
        }
    }

    const onStart = async (item: MaintenanceItem) => {
        try {
            const res = await startCarMaintenance(item.carId, {
                reason: item.reason ?? undefined,
                urgency: item.urgency ?? undefined,
            })
            if (res && "error" in res) {
                toast.error(res.error)
                return
            }
            toast.success("Maintenance started")
            await load()
        } catch {
            toast.error("Failed to start maintenance")
        }
    }

    const onComplete = async (item: MaintenanceItem) => {
        try {
            const res = await completeCarMaintenance(item.carId)
            if (res && "error" in res) {
                toast.error(res.error)
                return
            }
            toast.success("Maintenance completed")
            await load()
        } catch {
            toast.error("Failed to complete maintenance")
        }
    }

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-full text-slate-900">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-900">Upcoming Maintenance</h3>
                    <p className="text-sm text-slate-500">{statsLabel}</p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => setOpen(true)}
                >
                    <Plus className="w-4 h-4" />
                    Schedule
                </Button>
            </div>

            <div className="space-y-4">
                {loadError && (
                    <div className="text-sm text-red-700 border border-red-100 bg-red-50 rounded-lg p-4">
                        {loadError}
                    </div>
                )}
                {items.length === 0 ? (
                    <div className="text-sm text-slate-500 border border-slate-100 bg-slate-50 rounded-lg p-4">
                        No maintenance scheduled in the next 30 days.
                    </div>
                ) : (
                    items.map((item) => {
                        const dateLabel =
                            item.status === "MAINTENANCE"
                                ? (humanDate(item.startedAt) ? `Started ${humanDate(item.startedAt)}` : "In progress")
                                : (humanDate(item.dueAt) ? `Due ${humanDate(item.dueAt)}` : "Scheduled")

                        return (
                            <div key={item.carId} className="flex items-start gap-4 p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors group">
                                <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center border border-slate-200 shadow-sm">
                                    <Wrench className={`w-5 h-5 ${urgencyColor(item.urgency)}`} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start gap-3">
                                        <h4 className="font-medium text-slate-900 text-sm">{item.carLabel}</h4>
                                        <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">{dateLabel}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {item.reason || "Maintenance"}
                                        {item.urgency ? ` • ${item.urgency}` : ""}
                                    </p>
                                </div>

                                {item.status === "MAINTENANCE" ? (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 w-8 p-0 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => onComplete(item)}
                                        title="Mark completed"
                                    >
                                        <CheckCircle2 className="w-5 h-5" />
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-8 w-8 p-0 text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => onStart(item)}
                                        title="Start maintenance"
                                    >
                                        <Play className="w-5 h-5" />
                                    </Button>
                                )}
                            </div>
                        )
                    })
                )}
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-lg bg-white text-slate-900">
                    <DialogHeader>
                        <DialogTitle>Schedule Maintenance</DialogTitle>
                        <DialogDescription>
                            Pick a car and set the service details (oil change, tire rotation, etc).
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Car</Label>
                            <Select value={carId} onValueChange={setCarId}>
                                <SelectTrigger className="bg-white text-slate-900">
                                    <SelectValue placeholder={loading ? "Loading..." : "Select a car"} />
                                </SelectTrigger>
                                <SelectContent className="bg-white text-slate-900">
                                    {cars.length === 0 && (
                                        <SelectItem value="__none__" disabled>
                                            {loading ? "Loading..." : "No cars found"}
                                        </SelectItem>
                                    )}
                                    {cars.map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                            {c.make} {c.model} ({c.plateNumber}) • {c.status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Service / Reason</Label>
                            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Oil change" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Urgency</Label>
                                <Select value={urgency} onValueChange={(v) => setUrgency(v as typeof urgency)}>
                                    <SelectTrigger className="bg-white text-slate-900">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white text-slate-900">
                                        <SelectItem value="LOW">LOW</SelectItem>
                                        <SelectItem value="MEDIUM">MEDIUM</SelectItem>
                                        <SelectItem value="HIGH">HIGH</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Due Date</Label>
                                <Input type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Start Now?</Label>
                            <Select value={startNow} onValueChange={(v) => setStartNow(v as "YES" | "NO")}>
                                <SelectTrigger className="bg-white text-slate-900">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-white text-slate-900">
                                    <SelectItem value="YES">Yes (move car to Maintenance)</SelectItem>
                                    <SelectItem value="NO">No (schedule only)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button onClick={onSchedule} className="bg-slate-900 text-white hover:bg-slate-800">
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
