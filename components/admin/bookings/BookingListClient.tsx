"use client"

import { BookingDetailDialog } from "@/components/admin/bookings/BookingDetailDialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Booking } from "@/types/booking"
import { Search, RefreshCw } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { format } from "date-fns"

const StatusBadge = ({ status }: { status: string }) => {
    const colorClass = {
        PENDING: "bg-yellow-100 text-yellow-800",
        CONFIRMED: "bg-green-100 text-green-800",
        COMPLETED: "bg-slate-100 text-slate-800",
        CANCELLED: "bg-red-100 text-red-800",
        REJECTED: "bg-red-100 text-red-800",
    }[status] || "bg-slate-100 text-slate-800";

    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
            {status}
        </span>
    )
}

interface BookingListClientProps {
    bookings: Booking[];
}

export function BookingListClient({ bookings }: BookingListClientProps) {
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const router = useRouter()

    const lastCheckedRef = useRef<number>(Date.now())
    const inFlightRef = useRef(false)

    useEffect(() => {
        lastCheckedRef.current = Date.now()

        const interval = setInterval(async () => {
            if (document.hidden) return
            if (dialogOpen) return
            if (inFlightRef.current) return

            const now = Date.now()
            inFlightRef.current = true
            try {
                const res = await fetch(
                    `/api/admin/booking-update-count?since=${encodeURIComponent(lastCheckedRef.current)}`,
                    { cache: "no-store" }
                )
                if (res.ok) {
                    const data = (await res.json()) as { count?: unknown }
                    const count = Number(data.count) || 0
                    if (count > 0) router.refresh()
                }
                lastCheckedRef.current = now
            } catch {
                // Ignore transient polling errors.
            } finally {
                inFlightRef.current = false
            }
        }, 20000)

        return () => clearInterval(interval)
    }, [dialogOpen, router])

    // Manual Refresh
    const handleRefresh = () => {
        router.refresh();
        toast.success("Bookings list refreshed");
    }

    // Filter Logic
    const filteredBookings = bookings.filter(b =>
        b.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const handleRowClick = (booking: Booking) => {
        setSelectedBooking(booking)
        setDialogOpen(true)
    }

    const formatTripDate = (value: string) => {
        const d = new Date(value)
        return Number.isNaN(d.getTime()) ? "—" : format(d, "yyyy-MM-dd")
    }

    return (
        <div className="space-y-6">
            <div>
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Bookings</h1>
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Live Updates Active"></span>
                </div>
                <p className="text-slate-500">Manage and verify booking requests.</p>
            </div>

            <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by name or ID..."
                        className="pl-9 bg-white text-slate-900 shadow-sm"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Button
                    variant="secondary"
                    onClick={handleRefresh}
                    className="gap-2 bg-slate-900 text-white hover:bg-slate-800 shadow-sm"
                >
                    <RefreshCw className="w-4 h-4" />
                    Refresh List
                </Button>
            </div>

            <Tabs defaultValue="ALL" className="w-full">
                <TabsList className="bg-white border p-1 text-slate-900">
                    <TabsTrigger value="ALL">All Requests</TabsTrigger>
                    <TabsTrigger value="PENDING">Pending</TabsTrigger>
                    <TabsTrigger value="CONFIRMED">Confirmed</TabsTrigger>
                    <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
                    <TabsTrigger value="CANCELLED">Cancelled</TabsTrigger>
                    <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
                </TabsList>

                {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "REJECTED"].map((tabState) => (
                    <TabsContent key={tabState} value={tabState} className="mt-4">
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-slate-900">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Booking ID</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Car</TableHead>
                                        <TableHead>Dates</TableHead>
                                        <TableHead>Total</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredBookings
                                        .filter(b => tabState === "ALL" ? true : b.status === tabState)
                                        .map((booking) => (
                                            <TableRow
                                                key={booking.id}
                                                className="cursor-pointer hover:bg-slate-50"
                                                onClick={() => handleRowClick(booking)}
                                            >
                                                <TableCell className="font-mono text-xs text-slate-500">#{booking.bookingNumber || booking.id.slice(0, 8)}</TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{booking.customer.name}</div>
                                                    <div className="text-xs text-slate-500">{booking.customer.phone}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{booking.car.make} {booking.car.model}</div>
                                                    <div className="text-xs text-slate-500">{booking.car.plateNumber}</div>
                                                </TableCell>
                                                <TableCell className="text-xs">
                                                    {formatTripDate(booking.startDate)} - {formatTripDate(booking.endDate)}
                                                </TableCell>
                                                <TableCell className="font-medium">PKR {booking.totalAmount.toLocaleString()}</TableCell>
                                                <TableCell>
                                                    <div className={`text-xs font-semibold px-2 py-0.5 w-fit rounded ${booking.paymentStatus === "PAID" ? "bg-green-100 text-green-700" :
                                                        booking.paymentStatus === "PARTIAL" ? "bg-yellow-100 text-yellow-700" :
                                                            "bg-red-50 text-red-700"
                                                        }`}>
                                                        {booking.paymentStatus || "UNPAID"}
                                                    </div>
                                                    {booking.paymentStatus === "PARTIAL" && (
                                                        <div className="text-[10px] text-slate-500 mt-1">
                                                            Paid: {booking.amountPaid?.toLocaleString() || 0}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell><StatusBadge status={booking.status} /></TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleRowClick(booking)
                                                        }}
                                                    >
                                                        View
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    {filteredBookings.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                                                No bookings found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>
                ))}
            </Tabs>

            {selectedBooking && (
                <BookingDetailDialog
                    booking={selectedBooking}
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                />
            )}
        </div>
    )
}
