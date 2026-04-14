"use client";

import type { Car } from "@/types/car";
import { ShieldCheck, Info } from "lucide-react";
import Image from "next/image";

interface BookingSummaryProps {
    car: Car;
    days: number;
    mode: "driver" | "self";
}

export const BookingSummary = ({ car, days, mode }: BookingSummaryProps) => {
    const rentalCost = car.pricePerDay * days;
    const driverFeePerDay = 2000;
    const driverCost = mode === "driver" ? driverFeePerDay * days : 0;

    // Security Deposit logic: refundable for self-drive
    const securityDeposit = mode === "self" ? 50000 : 0;

    const total = rentalCost + driverCost + securityDeposit;

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Booking Summary</h3>

            {/* Car Info */}
            <div className="flex gap-4 mb-6">
                <div className="w-20 h-14 bg-slate-100 rounded-lg overflow-hidden relative">
                    <Image
                        src={car.image}
                        alt={car.model}
                        fill
                        className="object-cover"
                    />
                </div>
                <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{car.model}</h4>
                    <p className="text-sm text-slate-500">{car.category}</p>
                </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Rental Rate ({days} days)</span>
                    <span>PKR {rentalCost.toLocaleString()}</span>
                </div>

                {mode === "driver" && (
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Driver Fee ({days} days)</span>
                        <span>PKR {driverCost.toLocaleString()}</span>
                    </div>
                )}

                {mode === "self" && (
                    <div className="flex justify-between text-orange-600 dark:text-orange-400 font-medium">
                        <div className="flex items-center gap-1">
                            <span>Security Deposit</span>
                            <Info className="w-3 h-3" />
                        </div>
                        <span>PKR {securityDeposit.toLocaleString()}</span>
                    </div>
                )}
            </div>

            <div className="my-4 h-px bg-slate-100 dark:bg-slate-800" />

            {/* Total */}
            <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white text-lg">Total</span>
                <span className="font-bold text-primary text-xl">PKR {total.toLocaleString()}</span>
            </div>

            {mode === "self" && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/10 rounded-lg flex gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                        Security deposit is 100% refundable upon safe return of the vehicle.
                    </p>
                </div>
            )}
        </div>
    );
};
