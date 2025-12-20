"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Car } from "@prisma/client";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Gauge, Map as MapIcon } from "lucide-react";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/components/ui/LocationPicker").then(mod => mod.LocationPicker), {
    ssr: false,
    loading: () => <div className="h-[500px] w-full bg-slate-900 rounded-xl flex items-center justify-center text-slate-400">Loading Map...</div>
});

interface RentalModalProps {
    car: Car | null;
    isOpen: boolean;
    onClose: () => void;
}

export const RentalModal = ({ car, isOpen, onClose }: RentalModalProps) => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);

    // Form State
    const [location, setLocation] = useState("");
    const [dropoffLocation, setDropoffLocation] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [mode, setMode] = useState<"self" | "driver">("self");

    if (!car) return null;

    const handleProceed = () => {
        console.log("Proceed clicked", { startDate, endDate, location, dropoffLocation });

        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!startDate || !endDate || !location) {
            toast.error("Please fill in all details");
            return;
        }

        if (start < today) {
            toast.error("Pickup date cannot be in the past");
            return;
        }

        if (end < start) {
            toast.error("Return date must be after pickup date");
            return;
        }

        setIsLoading(true);
        console.log("Proceeding with params...");

        const params = new URLSearchParams({
            carId: car.id,
            mode,
            startDate,
            endDate,
            location,
            dropoffLocation: dropoffLocation || location
        });

        if (mode === "self") {
            router.push(`/verification?${params.toString()}`);
        } else {
            router.push(`/checkout?${params.toString()}`);
        }
    };


    const handleLocationSelect = (loc: { address: string; lat: number; lng: number }) => {
        setLocation(loc.address);
        setIsMapOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] bg-slate-950 border-slate-800 text-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white">
                        Rent {car.make} {car.model}
                    </DialogTitle>
                    <DialogDescription className="text-slate-400">
                        Enter your rental details to proceed to secure checkout.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 py-4">

                    {/* Mode Selection */}
                    <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Rental Mode</Label>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900 rounded-lg border border-slate-800">
                            <button
                                onClick={() => setMode("self")}
                                className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${mode === "self"
                                    ? "bg-emerald-600 text-white shadow-lg"
                                    : "text-slate-400 hover:text-white"
                                    }`}
                            >
                                <Gauge className="w-4 h-4" />
                                Self Drive
                            </button>
                            <button
                                onClick={() => setMode("driver")}
                                className={`flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${mode === "driver"
                                    ? "bg-emerald-600 text-white shadow-lg"
                                    : "text-slate-400 hover:text-white"
                                    }`}
                            >
                                <UserIcon className="w-4 h-4" />
                                With Driver
                            </button>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Pick-up Location</Label>
                        <div className="relative flex gap-2">
                            <div className="relative flex-1">
                                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-emerald-500" />
                                <Input
                                    placeholder="City, Airport, or Address"
                                    className="pl-9 bg-slate-900 border-slate-800 text-white focus:ring-emerald-500"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                />
                            </div>
                            <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
                                <DialogTrigger asChild>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="bg-slate-900 border-slate-800 hover:bg-slate-800 shrink-0 p-0 w-9 h-9"
                                        title="Pick on Map"
                                        type="button"
                                    >
                                        <MapIcon className="w-4 h-4 text-emerald-500" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden bg-slate-900 border-slate-800">
                                    <DialogTitle className="sr-only">Select Location</DialogTitle>
                                    <LocationPicker
                                        onLocationSelect={handleLocationSelect}
                                        onClose={() => setIsMapOpen(false)}
                                    />
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>

                    {/* Drop-off Location */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Drop-off Location</Label>
                            <button
                                onClick={() => setDropoffLocation(location)}
                                type="button"
                                className="text-[10px] text-emerald-500 hover:text-emerald-400 font-medium transition-colors"
                            >
                                Same as Pick-up
                            </button>
                        </div>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-emerald-500" />
                            <Input
                                placeholder="Same as Pick-up"
                                className="pl-9 bg-slate-900 border-slate-800 text-white focus:ring-emerald-500"
                                value={dropoffLocation}
                                onChange={(e) => setDropoffLocation(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Pick-up Date</Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-emerald-500" />
                                <Input
                                    type="date"
                                    min={new Date().toISOString().split('T')[0]}
                                    className="pl-9 bg-slate-900 border-slate-800 text-white focus:ring-emerald-500 [color-scheme:dark]"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Return Date</Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-emerald-500" />
                                <Input
                                    type="date"
                                    min={startDate || new Date().toISOString().split('T')[0]}
                                    className="pl-9 bg-slate-900 border-slate-800 text-white focus:ring-emerald-500 [color-scheme:dark]"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                </div>

                <div className="flex flex-col gap-3 mt-2">
                    <Button
                        onClick={handleProceed}
                        disabled={isLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-12 rounded-xl"
                    >
                        {isLoading ? "Processing..." : "Proceed to Checkout"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

function UserIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    )
}
