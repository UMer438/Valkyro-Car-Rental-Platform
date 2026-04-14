"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle, Printer } from "lucide-react";
import { format } from "date-fns";

type DateLike = string | number | Date;

type ReceiptBooking = {
    id: string;
    bookingNumber?: number | null;
    updatedAt: DateLike;
    startDate: DateLike;
    endDate: DateLike;
    totalDays: number;
    type: "SELF_DRIVE" | "WITH_DRIVER" | string;
    baseRate: number;
    driverFee: number;
    securityDeposit: number;
    discount: number;
    totalAmount: number;
    amountPaid?: number | null;
    paymentStatus?: "PAID" | "UNPAID" | "PARTIAL" | string | null;
    paymentMethod?: "CASH" | "CARD" | "JAZZCASH" | "EASYPAISA" | string | null;
    assignedDriverName?: string | null;
    user?: { name?: string | null; email?: string | null; phone?: string | null } | null;
    car?: { make?: string | null; model?: string | null; plateNumber?: string | null } | null;
};

interface ReceiptModalProps {
    booking: ReceiptBooking | null;
    isOpen: boolean;
    onClose: () => void;
}

export const ReceiptModal = ({ booking, isOpen, onClose }: ReceiptModalProps) => {

    if (!booking) return null;
    const baseRate = Number.isFinite(booking.baseRate) ? booking.baseRate : 0;

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl bg-white text-slate-900 overflow-hidden print:shadow-none print:border-none print:w-full print:max-w-none print:fixed print:inset-0 print:h-screen print:z-[9999]" id="receipt-content">
                <div className="print:hidden">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-emerald-600">
                            <CheckCircle className="w-6 h-6" /> Booking Confirmed
                        </DialogTitle>
                    </DialogHeader>
                </div>

                {/* Printable Area */}
                <div className="p-6 space-y-6 print:p-0 print:space-y-4">

                    {/* Header */}
                    <div className="flex justify-between items-start border-b pb-6">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight text-slate-900">RENTAL RECEIPT</h2>
                            <p className="text-slate-500 text-sm mt-1">Receipt #{booking.bookingNumber || booking.id.slice(0, 8).toUpperCase()}</p>
                            <p className="text-slate-500 text-sm">Date: {format(new Date(booking.updatedAt), "PPP")}</p>
                        </div>
                        <div className="text-right">
                            <div className="font-bold text-lg text-slate-900">Valkyro Rentals</div>
                            <div className="text-sm text-slate-500">support@valkyro.com</div>
                            <div className="text-sm text-slate-500">+92 300 1234567</div>
                        </div>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Customer Details</h3>
                            <div className="font-medium text-slate-900">{booking.user?.name || "Valued Customer"}</div>
                            <div className="text-sm text-slate-500">{booking.user?.email}</div>
                            <div className="text-sm text-slate-500">{booking.user?.phone}</div>
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Rental Details</h3>
                            <div className="font-medium text-slate-900">{booking.car?.make} {booking.car?.model}</div>
                            <div className="text-sm text-slate-500">Plate: {booking.car?.plateNumber}</div>
                            <div className="text-sm text-slate-500 mt-1">
                                {format(new Date(booking.startDate), "MMM d")} - {format(new Date(booking.endDate), "MMM d, yyyy")}
                                <span className="ml-1 text-slate-400">({booking.totalDays} Days)</span>
                            </div>
                        </div>
                    </div>

                    {booking.type === "WITH_DRIVER" && (
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                            <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Assigned Driver</h3>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-slate-200 rounded-full flex items-center justify-center">
                                    <span className="font-bold text-slate-500">{booking.assignedDriverName?.[0] || "D"}</span>
                                </div>
                                <div>
                                    <div className="font-medium text-slate-900">{booking.assignedDriverName || "Pending Assignment"}</div>
                                    <div className="text-xs text-slate-500">Contact support for details</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Payment Breakdown */}
                    <div>
                        <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Payment Summary</h3>

                        {/* Status Bar */}
                        <div className="flex items-center justify-between bg-slate-100 p-2 rounded-t-lg border-b border-slate-200">
                            <div className="flex gap-2 text-xs">
                                <span className="text-slate-500">Method:</span>
                                <span className="font-semibold">{booking.paymentMethod || "CASH"}</span>
                            </div>
                            <div className={`text-xs font-bold px-2 py-0.5 rounded ${booking.paymentStatus === "PAID" ? "bg-green-200 text-green-800" :
                                booking.paymentStatus === "PARTIAL" ? "bg-yellow-200 text-yellow-800" :
                                    "bg-red-100 text-red-800"
                                }`}>
                                {booking.paymentStatus || "UNPAID"}
                            </div>
                        </div>

                            <div className="bg-slate-50 rounded-b-lg p-4 space-y-2 text-sm border border-t-0 border-slate-100">
                            <div className="flex justify-between">
                                <span className="text-slate-600">Base Rental ({booking.totalDays} days)</span>
                                <span className="font-medium">PKR {(baseRate * booking.totalDays).toLocaleString()}</span>
                            </div>
                            {booking.driverFee > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Driver Fee</span>
                                    <span className="font-medium">PKR {booking.driverFee.toLocaleString()}</span>
                                </div>
                            )}
                            {booking.securityDeposit > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Security Deposit (Refundable)</span>
                                    <span className="font-medium">PKR {booking.securityDeposit.toLocaleString()}</span>
                                </div>
                            )}
                            {booking.discount > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <span>Discount Applied</span>
                                    <span className="font-bold">- PKR {booking.discount.toLocaleString()}</span>
                                </div>
                            )}

                            <div className="border-t border-slate-200 pt-3 mt-2 space-y-2">
                                <div className="flex justify-between items-center text-base">
                                    <span className="font-bold text-slate-900">Total Amount</span>
                                    <span className="font-bold text-slate-900">PKR {booking.totalAmount.toLocaleString()}</span>
                                </div>

                                {booking.paymentStatus === "PARTIAL" && (
                                    <>
                                        <div className="flex justify-between text-sm text-slate-600">
                                            <span>Amount Paid</span>
                                            <span>PKR {(booking.amountPaid || 0).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-sm text-red-600 font-semibold bg-red-50 p-1 rounded">
                                            <span>Remaining Balance</span>
                                            <span>PKR {(booking.totalAmount - (booking.amountPaid || 0)).toLocaleString()}</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="text-center text-xs text-slate-400 mt-8 print:mt-12">
                        Thank you for choosing Valkyro. Drive safe!
                    </div>
                </div>

                <div className="print:hidden">
                    <DialogFooter>
                        <Button variant="outline" onClick={onClose}>Close</Button>
                        <Button onClick={handlePrint} className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                            <Printer className="w-4 h-4" /> Print Receipt
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>

            {/* Print Styles */}
            <style jsx global>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #receipt-content, #receipt-content * {
                        visibility: visible;
                    }
                    #receipt-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        margin: 0;
                        padding: 20px;
                        box-shadow: none !important;
                        border: none !important;
                    }
                    /* Hide dialog overlay/backdrop */
                    [role="dialog"] {
                        position: static !important;
                    }
                    [data-state="open"] {
                        background: white !important;
                    }
                }
            `}</style>
        </Dialog>
    );
};
