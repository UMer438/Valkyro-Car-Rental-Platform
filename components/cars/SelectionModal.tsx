import { motion, AnimatePresence } from "framer-motion";
import { X, UserCheck, Key, ShieldCheck, AlertCircle } from "lucide-react";
import type { Car } from "@/types/car";

interface SelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedCar: Car | null;
    onSelectOption: (option: "driver" | "self") => void;
}

export const SelectionModal = ({ isOpen, onClose, selectedCar, onSelectOption }: SelectionModalProps) => {
    if (!isOpen || !selectedCar) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
                />

                {/* Modal */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-6 md:p-8 overflow-hidden border border-white/10"
                >
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-primary dark:text-white">Choose Your Journey</h2>
                            <p className="text-slate-500 text-sm mt-1">
                                How would you like to drive the <span className="font-semibold text-accent">{selectedCar.model}</span>?
                            </p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Option A: With Driver */}
                        <div
                            onClick={() => onSelectOption("driver")}
                            className="group cursor-pointer rounded-2xl border-2 border-slate-100 dark:border-slate-800 p-6 hover:border-accent hover:bg-accent/5 transition-all duration-300 relative overflow-hidden"
                        >
                            <div className="mb-4 w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                <UserCheck className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">With Driver</h3>
                            <p className="text-sm text-slate-500 mb-4">
                                Sit back and relax. Our professional chaffeurs will handle the traffic.
                            </p>
                            <ul className="text-xs text-slate-500 space-y-2 mb-4">
                                <li className="flex items-center gap-2">
                                    <ShieldCheck className="w-3 h-3 text-green-500" /> No liability for damages
                                </li>
                                <li className="flex items-center gap-2">
                                    <ShieldCheck className="w-3 h-3 text-green-500" /> Fuel not included
                                </li>
                            </ul>
                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-sm font-semibold text-primary">+ 2,000 PKR / day</span>
                            </div>
                        </div>

                        {/* Option B: Self Drive */}
                        <div
                            onClick={() => onSelectOption("self")}
                            className="group cursor-pointer rounded-2xl border-2 border-slate-100 dark:border-slate-800 p-6 hover:border-accent hover:bg-accent/5 transition-all duration-300"
                        >
                            <div className="mb-4 w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
                                <Key className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Self-Drive</h3>
                            <p className="text-sm text-slate-500 mb-4">
                                Take control of the wheel. Enjoy complete privacy and freedom.
                            </p>
                            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/20">
                                <div className="flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                                    <p className="text-xs text-red-600/90 dark:text-red-400 font-medium">
                                        Requires CNIC Verification & Security Deposit
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                </motion.div>
            </div>
        </AnimatePresence>
    );
};
