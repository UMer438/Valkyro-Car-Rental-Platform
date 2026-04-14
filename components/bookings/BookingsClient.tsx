"use client";

import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ReceiptModal } from "@/components/bookings/ReceiptModal";
import { useEffect, useMemo, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";

type DateLike = string | number | Date;

type CustomerBooking = {
    id: string;
    bookingNumber?: number | null;
    status: string;
    paymentStatus?: string | null;
    paymentMethod?: string | null;
    amountPaid?: number | null;
    discount: number;
    driverFee: number;
    securityDeposit: number;
    startDate: DateLike;
    endDate: DateLike;
    totalDays: number;
    totalAmount: number;
    type: string;
    baseRate: number;
    updatedAt: DateLike;
    car: {
        make: string;
        model: string;
        year: number;
        plateNumber: string;
        imageUrl: string;
    };
    user: {
        name: string | null;
        email: string | null;
        phone: string | null;
    };
};

function StatusBadge({ status }: { status: string }) {
    const styles = {
        PENDING: "bg-yellow-100 text-yellow-800",
        CONFIRMED: "bg-green-100 text-green-800",
        COMPLETED: "bg-slate-100 text-slate-800",
        CANCELLED: "bg-red-100 text-red-800",
        REJECTED: "bg-red-100 text-red-800",
    }[status] || "bg-slate-100 text-slate-800";

    return (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles}`}>
            {status}
        </span>
    );
}

export function BookingsClient({ bookings }: { bookings: CustomerBooking[] }) {
    const [selectedBooking, setSelectedBooking] = useState<CustomerBooking | null>(null);
    const [isReceiptOpen, setIsReceiptOpen] = useState(false);
    const router = useRouter();

    const shouldPoll = useMemo(() => {
        const terminalStatuses = new Set(["COMPLETED", "CANCELLED", "REJECTED"]);
        return bookings.some((b) => !terminalStatuses.has(String(b?.status ?? "").toUpperCase()));
    }, [bookings]);

    const lastCheckedRef = useRef<number>(Date.now());
    const inFlightRef = useRef(false);

    useEffect(() => {
        if (!shouldPoll) return;

        lastCheckedRef.current = Date.now();

        const interval = setInterval(async () => {
            if (document.hidden) return;
            if (inFlightRef.current) return;

            const now = Date.now();
            inFlightRef.current = true;
            try {
                const res = await fetch(
                    `/api/bookings/updates?since=${encodeURIComponent(lastCheckedRef.current)}`,
                    { cache: "no-store" }
                );
                if (res.ok) {
                    const data = (await res.json()) as { updates?: unknown[] };
                    if (data.updates?.length) router.refresh();
                }
                lastCheckedRef.current = now;
            } catch {
                // Ignore transient polling errors.
            } finally {
                inFlightRef.current = false;
            }
        }, 15000);

        return () => clearInterval(interval);
    }, [router, shouldPoll]);

    const handleViewReceipt = (booking: CustomerBooking) => {
        setSelectedBooking(booking);
        setIsReceiptOpen(true);
    };

    if (bookings.length === 0) {
        return (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-semibold mb-2">No bookings yet</h3>
                <p className="text-slate-500 mb-6">Start your journey by finding the perfect car.</p>
                <Link href="/cars">
                    <Button>Browse Fleet</Button>
                </Link>
            </div>
        );
    }

    return (
        <>
            <div className="grid gap-4">
                {bookings.map((booking) => (
                    <Card key={booking.id} className="overflow-hidden">
                        <div className="flex flex-col md:flex-row">
                            <div className="relative w-full md:w-48 h-32 md:h-auto">
                                {typeof booking.car?.imageUrl === "string" && booking.car.imageUrl.trim() ? (
                                    <Image
                                        src={booking.car.imageUrl.trim()}
                                        alt={booking.car.model}
                                        fill
                                        unoptimized
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center bg-slate-100 text-xs text-slate-500">
                                        No image
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 p-6">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h3 className="font-bold text-lg">{booking.car.make} {booking.car.model}</h3>
                                        <p className="text-sm text-slate-500 font-mono">#{booking.bookingNumber || booking.id.slice(0, 8)}</p>
                                    </div>
                                    <StatusBadge status={booking.status} />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4 text-sm">
                                    <div>
                                        <p className="text-slate-500 text-xs uppercase tracking-wider">Dates</p>
                                        <p className="font-medium">
                                            {format(new Date(booking.startDate), "MMM d")} - {format(new Date(booking.endDate), "MMM d, yyyy")}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500 text-xs uppercase tracking-wider">Total Amount</p>
                                        <p className="font-medium text-emerald-600">PKR {booking.totalAmount.toLocaleString()}</p>
                                    </div>
                                </div>

                                {/* Status Specific Actions/Messages */}
                                {(booking.status === "PENDING") && (
                                    <div className="bg-blue-50 text-blue-700 text-sm px-3 py-2 rounded-lg">
                                        Please wait for admin approval. We will notify you shortly.
                                    </div>
                                )}
                                {(booking.status === "REJECTED") && (
                                    <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">
                                        Your booking request was rejected. Please contact support.
                                    </div>
                                )}
                                {(booking.status === "CONFIRMED") && (
                                    <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                        <span>Booking Confirmed! Please pick up the car on time.</span>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="bg-white border-green-200 text-green-700 hover:bg-green-100"
                                            onClick={() => handleViewReceipt(booking)}
                                        >
                                            <FileText className="w-4 h-4 mr-2" /> View Receipt
                                        </Button>
                                    </div>
                                )}

                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <ReceiptModal
                booking={selectedBooking}
                isOpen={isReceiptOpen}
                onClose={() => setIsReceiptOpen(false)}
            />
        </>
    );
}
