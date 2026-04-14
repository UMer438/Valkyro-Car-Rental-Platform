"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Booking } from "@/types/booking"
import { BadgeCheck, Ban, CheckCircle2, User, Eye, X } from "lucide-react"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { approveBooking, updateBookingPayment } from "@/actions/admin"
import { useRouter } from "next/navigation"
import { format } from "date-fns"

interface BookingDetailDialogProps {
    booking: Booking
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function BookingDetailDialog({ booking, open, onOpenChange }: BookingDetailDialogProps) {
    const [isVerifyingDocs, setIsVerifyingDocs] = useState(false)
    const [docsVerified, setDocsVerified] = useState(booking.customer.verificationStatus === "VERIFIED")
    const [assignedDriverId, setAssignedDriverId] = useState<string | undefined>(booking.driverId)
    const [discount, setDiscount] = useState(0)
    const [previewImage, setPreviewImage] = useState<string | null>(null)

    // Payment States - Initialized with default or current values if they existed
    const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "JAZZCASH" | "EASYPAISA">(
        booking.paymentMethod ?? "CASH"
    )
    const [paymentStatus, setPaymentStatus] = useState<"PAID" | "UNPAID" | "PARTIAL">(
        booking.paymentStatus ?? "UNPAID"
    )
    const [amountPaid, setAmountPaid] = useState<string>(String(booking.amountPaid ?? 0))

    // Logic: Can only approve if Docs are verified OR if it's "With Driver" (assuming less strict requirement, but let's enforce for all new users)
    // Or maybe "With Driver" doesn't need license, just CNIC. For simplicity, we enforce Check for Self-Drive.
    const isSelfDrive = booking.type === "SELF_DRIVE"
    const canApprove = !isSelfDrive || docsVerified

    const handleVerifyDocs = () => {
        setIsVerifyingDocs(true)
        // Simulate API call
        setTimeout(() => {
            setDocsVerified(true)
            setIsVerifyingDocs(false)
            toast.success("Documents marked as Verified")
        }, 1000)
    }

    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false) // Renamed from isProcessing
    const [isSavingPayment, setIsSavingPayment] = useState(false)

    useEffect(() => {
        setDocsVerified(booking.customer.verificationStatus === "VERIFIED")
        setAssignedDriverId(booking.driverId)
        setDiscount(0)
        setPaymentMethod(booking.paymentMethod ?? "CASH")
        setPaymentStatus(booking.paymentStatus ?? "UNPAID")
        setAmountPaid(String(booking.amountPaid ?? 0))
        setPreviewImage(null)
    }, [
        booking.amountPaid,
        booking.customer.verificationStatus,
        booking.driverId,
        booking.id,
        booking.paymentMethod,
        booking.paymentStatus,
    ])

    const tripDatesLabel = useMemo(() => {
        const start = new Date(booking.startDate)
        const end = new Date(booking.endDate)
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "—"
        return `${format(start, "MMM d, yyyy")} - ${format(end, "MMM d, yyyy")} (${booking.totalDays} Days)`
    }, [booking.endDate, booking.startDate, booking.totalDays])

    const effectiveTotal = useMemo(() => {
        return Math.max(0, booking.totalAmount - (discount || 0))
    }, [booking.totalAmount, discount])

    const handleSavePayment = async () => {
        setIsSavingPayment(true)
        try {
            const result = await updateBookingPayment(booking.id, {
                paymentStatus,
                paymentMethod,
                amountPaid: parseInt(amountPaid) || 0,
            })
            if (result && "error" in result) {
                toast.error(result.error)
            } else {
                toast.success("Payment updated")
                router.refresh()
            }
        } catch (e) {
            const message = e instanceof Error ? e.message : "Failed to update payment"
            toast.error(message)
        } finally {
            setIsSavingPayment(false)
        }
    }

    const handleApprove = async () => {
        setIsLoading(true);

        // Mock drivers for selection (replace with actual data if available)
        const drivers = [
            { id: "ali", name: "Ali Khan" },
            { id: "usman", name: "Usman Bhatti" },
        ];

        // If driver selected from dropdown, use that name. Else use manual name.
        const driverName = assignedDriverId === "ali" ? "Ali Khan" : assignedDriverId === "usman" ? "Usman Bhatti" : undefined;

        const finalDriverName = assignedDriverId
            ? drivers.find(d => d.id === assignedDriverId)?.name
            : driverName;

        const result = await approveBooking(booking.id, {
            discount: discount,
            driverId: assignedDriverId || undefined,
            driverName: finalDriverName,
            paymentStatus,
            paymentMethod,
            amountPaid: parseInt(amountPaid) || 0
        })

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success(`Booking Approved!`)
            onOpenChange(false)
            router.refresh()
        }
        setIsLoading(false)
    }

    const handleReject = async () => {
        setIsLoading(true) // Renamed from isProcessing
        // Add createRejectBooking action import if not auto-imported
        const result = await import("@/actions/admin").then(mod => mod.rejectBooking(booking.id))

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success(`Booking Rejected`)
            onOpenChange(false)
            router.refresh()
        }
        setIsLoading(false)
    }

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent
                    className="max-w-3xl w-[95vw] max-h-[90vh] overflow-y-auto sm:rounded-2xl grid gap-6 bg-white text-slate-900"
                    style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', position: 'fixed' }}
                >
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            Booking #{booking.bookingNumber || booking.id}
                            <span className={`text-xs px-2 py-1 rounded-full ${booking.status === "PENDING" ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"
                                }`}>
                                {booking.status}
                            </span>
                        </DialogTitle>
                        <DialogDescription>
                            Request by {booking.customer.name} for {booking.car.make} {booking.car.model}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid md:grid-cols-2 gap-6 mt-4">
                        {/* Left Column: Trip & Car Details */}
                        <div className="space-y-6">
                            <div className="bg-slate-50 p-4 rounded-lg border">
                                <h3 className="text-sm font-semibold mb-3">Trip Details</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Dates</span>
                                        <span className="font-medium">{tripDatesLabel}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Type</span>
                                        <span className="font-medium text-purple-600">{isSelfDrive ? "Self Drive" : "With Driver"}</span>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
                                        <span className="text-slate-900 font-bold">Total</span>
                                        <div className="text-right">
                                            <div className={discount > 0 ? "line-through text-slate-400 text-xs" : "text-slate-900 font-bold"}>
                                                PKR {booking.totalAmount.toLocaleString()}
                                            </div>
                                            {discount > 0 && (
                                                <div className="text-emerald-600 font-bold text-lg">
                                                    PKR {effectiveTotal.toLocaleString()}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    {/* Discount Engine */}
                                    <div className="pt-2 border-t border-slate-100 mt-2">
                                        <label className="text-xs font-medium text-slate-500 mb-1 block">Manual Discount (PKR)</label>
                                        <div className="flex gap-2">
                                            <Input
                                                type="number"
                                                className="flex h-8 w-full rounded-md border border-input px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-white text-slate-900"
                                                placeholder="0"
                                                value={discount || ""}
                                                onChange={(e) => setDiscount(Number(e.target.value))}
                                            />
                                        </div>
                                    </div>

                                    {/* Payment Management Section */}
                                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg space-y-4 border border-slate-100 dark:border-slate-700 mt-4">
                                        <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                            <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                                            Payment Details
                                        </h4>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label className="text-xs mb-1 block aria-[current=true]:text-white">Method</Label>
                                                <Select
                                                    value={paymentMethod}
                                                    onValueChange={(val) => setPaymentMethod(val as "CASH" | "CARD" | "JAZZCASH" | "EASYPAISA")}
                                                >
                                                    <SelectTrigger className="bg-white text-slate-900">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-white text-slate-900">
                                                        <SelectItem value="CASH">Cash</SelectItem>
                                                        <SelectItem value="CARD">Card</SelectItem>
                                                        <SelectItem value="JAZZCASH">JazzCash</SelectItem>
                                                        <SelectItem value="EASYPAISA">EasyPaisa</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label className="text-xs mb-1 block aria-[current=true]:text-white">Status</Label>
                                                <Select
                                                    value={paymentStatus}
                                                    onValueChange={(val) => setPaymentStatus(val as "PAID" | "UNPAID" | "PARTIAL")}
                                                >
                                                    <SelectTrigger className="bg-white text-slate-900">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent className="bg-white text-slate-900">
                                                        <SelectItem value="UNPAID">Unpaid</SelectItem>
                                                        <SelectItem value="PARTIAL">Partial</SelectItem>
                                                        <SelectItem value="PAID">Full</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        {/* Amount Paid Input (Only if Partial) */}
                                        {paymentStatus === "PARTIAL" && (
                                            <div>
                                                <Label className="text-xs mb-1 block dark:text-slate-200">Amount Paid (PKR)</Label>
                                                <Input
                                                    type="number"
                                                    value={amountPaid}
                                                    onChange={(e) => setAmountPaid(e.target.value)}
                                                    placeholder="Enter amount paid"
                                                    className="bg-white text-slate-900 border-slate-200"
                                                />
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                    Remaining: <span className="font-medium text-red-500">{Math.max(0, effectiveTotal - (parseInt(amountPaid) || 0)).toLocaleString()}</span>
                                                </p>
                                            </div>
                                        )}

                                        <div className="flex justify-end">
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                className="bg-slate-900 text-white hover:bg-slate-800"
                                                onClick={handleSavePayment}
                                                disabled={isSavingPayment}
                                            >
                                                {isSavingPayment ? "Saving..." : "Save Payment"}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {booking.type === "WITH_DRIVER" && (
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Assign Driver</Label>
                                    <Select onValueChange={setAssignedDriverId} defaultValue={assignedDriverId}>
                                        <SelectTrigger className="bg-white text-slate-900">
                                            <SelectValue placeholder="Select a driver" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white text-slate-900 border-slate-200">
                                            <SelectItem value="ali">Ali Khan (4.9 ★)</SelectItem>
                                            <SelectItem value="usman">Usman Bhatti (4.7 ★)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Customer & Docs */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 pb-3 border-b">
                                <div className="h-10 w-10 bg-slate-200 rounded-full flex items-center justify-center overflow-hidden relative">
                                    {booking.customer.avatar ? (
                                        <Image src={booking.customer.avatar} alt={booking.customer.name} fill className="object-cover" />
                                    ) : (
                                        <User className="text-slate-500" />
                                    )}
                                </div>
                                <div>
                                    <div className="font-medium">{booking.customer.name}</div>
                                    <div className="text-xs text-slate-500">{booking.customer.phone}</div>
                                    {booking.customer.serialNumber && (
                                        <div className="text-[10px] text-slate-400 font-mono">ID: #{booking.customer.serialNumber}</div>
                                    )}
                                </div>
                                {docsVerified ? (
                                    <div className="ml-auto flex items-center text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded">
                                        <BadgeCheck className="w-3 h-3 mr-1" /> Verified
                                    </div>
                                ) : (
                                    <div className="ml-auto text-yellow-600 text-xs font-medium bg-yellow-50 px-2 py-1 rounded">
                                        Action Needed
                                    </div>
                                )}
                            </div>

                            {/* Documents Area */}
                            {isSelfDrive ? (
                                <div className="space-y-3">
                                    <h4 className="text-sm font-medium">Document Verification (Required for Self Drive)</h4>
                                    <div className="grid grid-cols-2 gap-3">
                                        {/* CNIC Front */}
                                        <div
                                            className="aspect-video bg-slate-100 rounded-md border relative overflow-hidden group cursor-pointer"
                                            onClick={() => booking.customer.cnicFront && setPreviewImage(booking.customer.cnicFront)}
                                        >
                                            {booking.customer.cnicFront ? (
                                                <Image src={booking.customer.cnicFront} alt="CNIC Front" fill className="object-cover" />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-xs text-slate-400">CNIC Not Uploaded</div>
                                            )}
                                            {booking.customer.cnicFront && (
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Eye className="text-white w-5 h-5" />
                                                </div>
                                            )}
                                        </div>

                                        {/* License Front */}
                                        <div
                                            className="aspect-video bg-slate-100 rounded-md border relative overflow-hidden group cursor-pointer"
                                            onClick={() => booking.customer.licenseFront && setPreviewImage(booking.customer.licenseFront)}
                                        >
                                            {booking.customer.licenseFront ? (
                                                <Image src={booking.customer.licenseFront} alt="License" fill className="object-cover" />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-xs text-slate-400">License Not Uploaded</div>
                                            )}
                                            {booking.customer.licenseFront && (
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Eye className="text-white w-5 h-5" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {!docsVerified && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                                            onClick={handleVerifyDocs}
                                            disabled={isVerifyingDocs}
                                        >
                                            {isVerifyingDocs ? "Verifying..." : (
                                                <>
                                                    <CheckCircle2 className="w-4 h-4" /> Mark Documents Verified
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-500 text-center border-dashed border">
                                    No documents required for &quot;With Driver&quot; bookings.
                                </div>
                            )}
                        </div>
                    </div>

                    <DialogFooter className="mt-8 pt-4 border-t">
                        <Button variant="ghost" onClick={handleReject} className="mr-auto text-red-600 hover:bg-red-50 hover:text-red-700">
                            <Ban className="w-4 h-4 mr-2" /> Reject Request
                        </Button>
                        <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                        <Button
                            onClick={handleApprove}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[120px]"
                            disabled={!canApprove || isLoading}
                        >
                            {isLoading ? "Approving..." : "Approve Booking"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
                <DialogContent className="max-w-[95vw] max-h-[95vh] w-auto h-auto p-0 bg-transparent border-none shadow-none flex items-center justify-center">
                    <DialogTitle className="sr-only">Document Preview</DialogTitle>
                    <DialogDescription className="sr-only">Image preview</DialogDescription>
                    <div className="relative w-auto h-auto min-w-[300px] min-h-[300px]">
                        {previewImage && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                                src={previewImage}
                                alt="Document Preview"
                                className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg shadow-2xl"
                            />
                        )}
                        <Button
                            variant="secondary"
                            size="sm"
                            className="absolute top-4 right-4 rounded-full bg-black/50 hover:bg-black/80 text-white h-8 w-8 p-0"
                            onClick={() => setPreviewImage(null)}
                        >
                            <X className="w-5 h-5" />
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
