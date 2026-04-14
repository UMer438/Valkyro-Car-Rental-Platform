"use client";

import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, MessageCircle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { BookingStatus } from "@prisma/client";
import { ReceiptModal } from "@/components/bookings/ReceiptModal";
import { FileText } from "lucide-react";

type ReceiptBooking = {
    id: string;
    bookingNumber: number | null;
    status: BookingStatus;
    paymentMethod: string | null;
    paymentStatus: string;
    amountPaid: number;
    discount: number;
    totalAmount: number;
    type: string;
    baseRate: number;
    driverFee: number;
    securityDeposit: number;
    totalDays: number;
    startDate: string;
    endDate: string;
    assignedDriverId: string | null;
    assignedDriverName: string | null;
    updatedAt: string;
    car: {
        make: string;
        model: string;
        plateNumber: string;
    };
    user: {
        name: string | null;
        email: string | null;
        phone: string | null;
    };
};

function SuccessContent() {
    const searchParams = useSearchParams();
    const bookingId = searchParams.get("id") || "PENDING";
    const [status, setStatus] = useState<BookingStatus | "LOADING">("LOADING");
    const [bookingDetails, setBookingDetails] = useState<ReceiptBooking | null>(null);
    const [isReceiptOpen, setIsReceiptOpen] = useState(false);
    const inFlightRef = useRef(false);

    // Polling Logic
    useEffect(() => {
        if (!bookingId || bookingId === "PENDING") return;
        let cancelled = false;
        let interval: ReturnType<typeof setInterval> | null = null;

        const fetchBooking = async () => {
            if (document.hidden) return;
            if (inFlightRef.current) return;
            inFlightRef.current = true;
            try {
                const res = await fetch(
                    `/api/bookings/status?id=${encodeURIComponent(bookingId)}`,
                    { cache: "no-store" }
                );
                if (!res.ok) return;
                const data = (await res.json()) as { booking?: ReceiptBooking };
                if (!data.booking) return;
                if (cancelled) return;

                setStatus(data.booking.status);
                setBookingDetails(data.booking);

                if (data.booking.status !== "PENDING" && interval) {
                    clearInterval(interval);
                    interval = null;
                }
            } catch {
                // Ignore transient polling errors.
            } finally {
                inFlightRef.current = false;
            }
        };

        fetchBooking();
        interval = setInterval(fetchBooking, 10000);

        return () => {
            cancelled = true;
            if (interval) clearInterval(interval);
        };
    }, [bookingId]);

    const isConfirmed = status === "CONFIRMED";
    const isRejected = status === "REJECTED" || status === "CANCELLED";

    return (
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4">
            {/* ... existing motion div ... */}
            <div className="max-w-md w-full"> {/* Wrapped to ensure ReceiptModal is outside overflow-hidden if needed, but Dialog is absolute/fixed anyway */}

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                >
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 text-center relative overflow-hidden transition-all duration-500">

                        {/* Dynamic Status Color Line */}
                        <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${isConfirmed ? "from-green-500 via-emerald-400 to-green-500" :
                            isRejected ? "from-red-500 via-rose-400 to-red-500" :
                                "from-yellow-500 via-orange-400 to-yellow-500"
                            }`} />

                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 transition-colors duration-500 ${isConfirmed ? "bg-green-100 text-green-600" :
                            isRejected ? "bg-red-100 text-red-600" :
                                "bg-yellow-100 text-yellow-600"
                            }`}>
                            {isConfirmed ? <CheckCircle2 className="w-10 h-10" /> :
                                isRejected ? <XCircle className="w-10 h-10" /> :
                                    <Loader2 className="w-10 h-10 animate-spin" />}
                        </div>

                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                            {isConfirmed ? "Booking Approved!" :
                                isRejected ? "Booking Rejected" :
                                    "Request Pending..."}
                        </h1>

                        <p className="text-slate-500 mb-6 transition-all">
                            {isConfirmed ? "Congratulations! Your ride is confirmed. You can now download your receipt." :
                                isRejected ? "Unfortunately, your booking could not be approved at this time." :
                                    "Please wait while an admin reviews your request. This page will update automatically."}
                        </p>

                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl mb-8">
                            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Booking ID</p>
                            <p className="text-xl font-mono font-bold text-slate-900 dark:text-white tracking-widest break-all">
                                {bookingId}
                            </p>
                        </div>

                        <div className="space-y-3">
                            {isConfirmed && (
                                <Button
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                                    onClick={() => setIsReceiptOpen(true)}
                                >
                                    <FileText className="w-4 h-4 mr-2" /> View Receipt
                                </Button>
                            )}

                            <Link href="/">
                                <Button variant="outline" className="w-full">
                                    Return Home
                                </Button>
                            </Link>

                            <Button className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white border-none shadow-none" onClick={() => window.open('https://wa.me/923001234567', '_blank')}>
                                <MessageCircle className="w-4 h-4 mr-2" /> Contact Support
                            </Button>
                        </div>

                    </div>
                </motion.div>
            </div>

            <ReceiptModal
                booking={bookingDetails}
                isOpen={isReceiptOpen}
                onClose={() => setIsReceiptOpen(false)}
            />
        </main>
    );
}

export default function SuccessPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <SuccessContent />
        </Suspense>
    )
}
