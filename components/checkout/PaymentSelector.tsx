"use client";

import { cn } from "@/lib/utils";
import { CreditCard, Wallet, Banknote } from "lucide-react";

export type PaymentMethod = "card" | "jazzcash" | "easypaisa" | "cash";

interface PaymentSelectorProps {
    selected: PaymentMethod;
    onSelect: (method: PaymentMethod) => void;
}

export const PaymentSelector = ({ selected, onSelect }: PaymentSelectorProps) => {
    const options = [
        {
            id: "card",
            label: "Credit / Debit Card",
            icon: CreditCard,
            description: "Secure payment via Stripe/Visa",
        },
        {
            id: "jazzcash",
            label: "JazzCash",
            icon: Wallet, // Ideally customized icon
            description: "Pay via Mobile Number",
        },
        {
            id: "easypaisa",
            label: "EasyPaisa",
            icon: Wallet,
            description: "Pay via Mobile Number",
        },
        {
            id: "cash",
            label: "Pay at Location",
            icon: Banknote,
            description: "Pay when you pick up the car",
        },
    ];

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Payment Method</h3>
            <div className="space-y-3">
                {options.map((option) => (
                    <div
                        key={option.id}
                        onClick={() => onSelect(option.id as PaymentMethod)}
                        className={cn(
                            "relative flex cursor-pointer rounded-xl border p-4 shadow-sm focus:outline-none transition-all duration-200",
                            selected === option.id
                                ? "border-accent ring-1 ring-accent bg-accent/5"
                                : "border-slate-200 dark:border-slate-700 hover:border-accent/50 hover:bg-slate-50 dark:hover:bg-slate-800"
                        )}
                    >
                        <div className="flex w-full items-center justify-between">
                            <div className="flex items-center">
                                <div className="text-sm">
                                    <div className={cn(
                                        "font-medium",
                                        selected === option.id ? "text-accent" : "text-slate-900 dark:text-white"
                                    )}>
                                        {option.label}
                                    </div>
                                    <div className="text-slate-500 text-xs">
                                        {option.description}
                                    </div>
                                </div>
                            </div>
                            <option.icon className={cn(
                                "h-5 w-5",
                                selected === option.id ? "text-accent" : "text-slate-400"
                            )} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
