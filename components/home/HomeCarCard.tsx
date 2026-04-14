"use client";

import { Car } from "@prisma/client";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Fuel, Gauge, Users } from "lucide-react"; // Changed Icons
import { motion } from "framer-motion";
import { useState } from "react";

interface HomeCarCardProps {
    car: Car & { rates?: { selfDrive: number; withDriver: number } };
    onRent: (car: Car) => void;
}

export const HomeCarCard = ({ car, onRent }: HomeCarCardProps) => {
    const imageSrc = typeof car.imageUrl === "string" ? car.imageUrl.trim() : "";
    const [erroredSrc, setErroredSrc] = useState<string | null>(null);
    const imageError = erroredSrc === imageSrc;

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="group relative bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-black/50 transition-all duration-300"
        >
            {/* Image Section */}
            <div className="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden">
                {imageSrc && !imageError ? (
                    <Image
                        src={imageSrc}
                        alt={`${car.make} ${car.model}`}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={() => setErroredSrc(imageSrc)}
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                        No image
                    </div>
                )}
                <div className="absolute top-4 left-4">
                    <span className="bg-slate-950/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-slate-800">
                        {car.year}
                    </span>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-lg font-bold text-white">{car.make} {car.model}</h3>
                        <p className="text-sm text-slate-400">{car.category}</p>
                    </div>
                </div>

                {/* Specs */}
                <div className="flex items-center gap-4 mb-6 text-slate-400 text-xs font-medium">
                    <div className="flex items-center gap-1.5">
                        <Gauge className="w-4 h-4 text-emerald-500" />
                        <span>{car.transmission}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Fuel className="w-4 h-4 text-emerald-500" />
                        <span>{car.fuelType || "Petrol"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-emerald-500" />
                        <span>{car.seats || 4} Seats</span>
                    </div>
                </div>

                {/* Price & Action */}
                <div className="flex items-center justify-between mt-auto">
                    <div>
                        <p className="text-emerald-500 font-bold text-xl">
                            <span className="text-xs text-slate-500 font-normal mr-1">from</span>
                            PKR {(car.rateSelfDrive || car.rateWithDriver).toLocaleString()}
                            <span className="text-xs text-slate-500 font-normal">/day</span>
                        </p>
                    </div>
                </div>

                <div className="mt-4">
                    <Button
                        onClick={() => onRent(car)}
                        className="w-full rounded-xl bg-white text-slate-900 hover:bg-emerald-500 hover:text-white group-hover:bg-emerald-600 transition-colors border-none"
                    >
                        Rent Now
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};
