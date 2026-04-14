"use client";

import { useState } from "react";
import { BookingSummary } from "@/components/checkout/BookingSummary";
import { PaymentSelector, PaymentMethod } from "@/components/checkout/PaymentSelector";
import { Button } from "@/components/ui/button";
import type { Car } from "@/types/car";
import { MotionWrapper } from "@/components/ui/MotionWrapper";
import { ArrowRight, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { createBooking } from "@/actions/customer";
import { toast } from "sonner"; // Assuming sonner is installed

interface CheckoutClientWrapProps {
    car: Car;
    mode: "self" | "driver";
    user?: { name?: string | null; phone?: string | null };
    searchParams?: { [key: string]: string | string[] | undefined };
}

export function CheckoutClientWrap({ car, mode, user, searchParams }: CheckoutClientWrapProps) {
    const router = useRouter();
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
    const [isLoading, setIsLoading] = useState(false);

    // Parse dates from searchParams or default to Tomorrow - +3 Days
    const startParam = searchParams?.startDate;
    const endParam = searchParams?.endDate;

    const startStr = Array.isArray(startParam) ? startParam[0] : startParam;
    const endStr = Array.isArray(endParam) ? endParam[0] : endParam;

    // Location
    const locationParam = searchParams?.location;
    const locationStr = Array.isArray(locationParam) ? locationParam[0] : locationParam;

    const startDate = startStr ? new Date(startStr) : new Date(new Date().setDate(new Date().getDate() + 1));
    const endDate = endStr ? new Date(endStr) : new Date(new Date().setDate(new Date().getDate() + 3));

    // Calculate days for UI display (safely)
    const totalDays = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));

    const handleConfirm = async () => {
        setIsLoading(true);

        // Validation: Check for "Invalid Date"
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            toast.error("Invalid booking dates. Please select dates again.");
            setIsLoading(false);
            return;
        }

        try {
            // Map payment method to server expected ENUM (uppercase)
            const serverPaymentMethod = paymentMethod.toUpperCase() as "CASH" | "CARD" | "JAZZCASH" | "EASYPAISA";

            const result = await createBooking({
                carId: car.id,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                type: mode === "driver" ? "WITH_DRIVER" : "SELF_DRIVE",
                paymentMethod: serverPaymentMethod,
            });

            if (result.error) {
                toast.error(result.error);
                // Redirect to login if user not logged in
                if (typeof result.error === "string" && result.error.includes("logged in")) {
                    router.push("/login?callbackUrl=/checkout");
                }
            } else {
                toast.success("Booking Request Submitted!");
                // Redirect with the actual booking ID if available, otherwise generic
                if (result.bookingId) {
                    router.push(`/success?id=${result.bookingId}`);
                } else {
                    router.push("/success");
                }
            }
        } catch (error) {
            console.error("Checkout Error:", error);
            toast.error("An unexpected error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8">

            <MotionWrapper>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Finalize Booking</h1>
                <p className="text-slate-500">Complete your reservation securely.</p>
            </MotionWrapper>

            {/* Driver & Booking Details */}
            <MotionWrapper delay={0.1}>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Booking & Driver Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6 text-sm">
                        {/* Personal Info */}
                        <div>
                            <label className="block text-slate-500 mb-1">Full Name</label>
                            <div className="font-medium text-slate-900 dark:text-white">
                                {user?.name || "Guest User"}
                            </div>
                        </div>
                        <div>
                            <label className="block text-slate-500 mb-1">Phone Number</label>
                            <div className="font-medium text-slate-900 dark:text-white">
                                {user?.phone || "+92 3** *******"}
                            </div>
                        </div>

                        {/* Booking Logistics */}
                        <div className="md:col-span-2 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-slate-500 mb-1">Location</label>
                                <div className="font-medium text-slate-900 dark:text-white truncate" title={locationStr}>
                                    {locationStr || "Main Office"}
                                </div>
                            </div>
                            <div>
                                <label className="block text-slate-500 mb-1">Start Date</label>
                                <div className="font-medium text-slate-900 dark:text-white">{startDate.toDateString()}</div>
                            </div>
                            <div>
                                <label className="block text-slate-500 mb-1">End Date</label>
                                <div className="font-medium text-slate-900 dark:text-white">{endDate.toDateString()}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </MotionWrapper>

            {/* Booking Summary */}
            <MotionWrapper delay={0.2}>
                <BookingSummary car={car} days={totalDays} mode={mode} />
            </MotionWrapper>

            {/* Payment Selector */}
            <MotionWrapper delay={0.3}>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                    <PaymentSelector selected={paymentMethod} onSelect={setPaymentMethod} />
                </div>
            </MotionWrapper>

            {/* Action Button */}
            <MotionWrapper delay={0.4}>
                <Button
                    size="lg"
                    className="w-full h-14 text-lg"
                    onClick={handleConfirm}
                    isLoading={isLoading}
                    rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                    Confirm Booking
                </Button>
                <div className="flex justify-center items-center gap-2 mt-4 text-slate-400 text-sm">
                    <Lock className="w-3 h-3" />
                    <span>Payments are SSL encrypted and secure.</span>
                </div>
            </MotionWrapper>

        </div>
    );
}
