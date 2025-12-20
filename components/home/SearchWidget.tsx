"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Search, Map as MapIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import dynamic from "next/dynamic";

const LocationPicker = dynamic(() => import("@/components/ui/LocationPicker").then(mod => mod.LocationPicker), {
    ssr: false,
    loading: () => <div className="h-[500px] w-full bg-slate-900 rounded-xl flex items-center justify-center text-slate-400">Loading Map...</div>
});

export const SearchWidget = () => {
    const router = useRouter();

    const [location, setLocation] = useState("");
    const [dropoffLocation, setDropoffLocation] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isMapOpen, setIsMapOpen] = useState(false);

    const handleLocationSelect = (loc: { address: string; lat: number; lng: number }) => {
        setLocation(loc.address);
        setIsMapOpen(false);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();

        if (!location || !startDate || !endDate) {
            toast.error("Please fill in all search details");
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (start < today) {
            toast.error("Pickup date cannot be in the past");
            return;
        }

        if (end < start) {
            toast.error("Return date must be after pickup date");
            return;
        }

        const params = new URLSearchParams();
        if (location) params.append("location", location);
        if (dropoffLocation) params.append("dropoffLocation", dropoffLocation);
        if (startDate) params.append("startDate", startDate);
        if (endDate) params.append("endDate", endDate);

        router.push(`/cars?${params.toString()}`);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="w-full max-w-5xl mx-auto"
        >
            <form
                onSubmit={handleSearch}
                className="relative bg-slate-900/60 backdrop-blur-xl rounded-[2rem] p-4 shadow-2xl shadow-black/50 border border-white/10 overflow-hidden"
            >
                {/* Glowing border effect */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-50" />

                <div className="flex flex-col gap-4">

                    {/* Inputs Row */}
                    <div className="flex flex-col lg:flex-row gap-4 w-full">

                        {/* Location Group */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Pick-up */}
                            <div className="relative group bg-white/5 hover:bg-white/10 rounded-2xl p-3 transition-all duration-300 border border-transparent hover:border-white/10">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-2">
                                    <MapPin className="w-3 h-3 text-emerald-500" />
                                    Pick-up Location
                                </label>
                                <div className="flex items-center">
                                    <input
                                        type="text"
                                        placeholder="City, Airport, or Address"
                                        className="w-full bg-transparent border-none p-0 text-base font-medium text-white placeholder:text-slate-600 focus:ring-0 focus:outline-none"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                    />
                                    <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
                                        <DialogTrigger asChild>
                                            <button
                                                type="button"
                                                className="p-1.5 rounded-full hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 transition-colors"
                                            >
                                                <MapIcon className="w-4 h-4" />
                                            </button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-[800px] p-0 bg-slate-900 border-slate-800">
                                            <DialogTitle className="sr-only">Select Location</DialogTitle>
                                            <LocationPicker
                                                onLocationSelect={handleLocationSelect}
                                                onClose={() => setIsMapOpen(false)}
                                            />
                                        </DialogContent>
                                    </Dialog>
                                </div>
                            </div>

                            {/* Drop-off */}
                            <div className="relative group bg-white/5 hover:bg-white/10 rounded-2xl p-3 transition-all duration-300 border border-transparent hover:border-white/10">
                                <div className="flex justify-between items-center mb-1">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                        <MapPin className="w-3 h-3 text-emerald-500" />
                                        Drop-off
                                    </label>
                                    <button
                                        onClick={() => setDropoffLocation(location)}
                                        type="button"
                                        className="text-[10px] text-emerald-500 hover:text-emerald-400 font-medium transition-colors"
                                    >
                                        Same as Pick-up
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Return Location (Optional)"
                                    className="w-full bg-transparent border-none p-0 text-base font-medium text-white placeholder:text-slate-600 focus:ring-0 focus:outline-none"
                                    value={dropoffLocation}
                                    onChange={(e) => setDropoffLocation(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Date Group */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Start Date */}
                            <div className="relative group bg-white/5 hover:bg-white/10 rounded-2xl p-3 transition-all duration-300 border border-transparent hover:border-white/10">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-2">
                                    <Calendar className="w-3 h-3 text-emerald-500" />
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full bg-transparent border-none p-0 text-base font-medium text-white focus:ring-0 focus:outline-none [color-scheme:dark]"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                            </div>

                            {/* End Date */}
                            <div className="relative group bg-white/5 hover:bg-white/10 rounded-2xl p-3 transition-all duration-300 border border-transparent hover:border-white/10">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-2">
                                    <Calendar className="w-3 h-3 text-emerald-500" />
                                    Return Date
                                </label>
                                <input
                                    type="date"
                                    min={startDate || new Date().toISOString().split('T')[0]}
                                    className="w-full bg-transparent border-none p-0 text-base font-medium text-white focus:ring-0 focus:outline-none [color-scheme:dark]"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </div>
                        </div>

                    </div>

                    {/* Search Button (Full Width Row) */}
                    <div className="w-full">
                        <Button
                            type="submit"
                            className="w-full py-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 hover:from-emerald-400 hover:to-emerald-600 text-white shadow-lg shadow-emerald-900/50 transition-all hover:scale-[1.01] active:scale-[0.99] border border-white/10 group"
                        >
                            <div className="flex flex-row items-center justify-center gap-2">
                                <Search className="w-5 h-5 group-hover:animate-pulse" />
                                <span className="text-sm font-bold uppercase tracking-widest">Search Available Cars</span>
                            </div>
                        </Button>
                    </div>

                </div>
            </form>
        </motion.div>
    );
};
