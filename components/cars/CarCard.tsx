"use client";

import type { Car } from "@/types/car";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Star, Gauge, CalendarDays, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface CarCardProps {
    car: Car;
    onBook?: (car: Car) => void;
}

export const CarCard = ({ car, onBook }: CarCardProps) => {
    const router = useRouter();
    const imageSrc = typeof car.image === "string" ? car.image.trim() : "";
    const [erroredSrc, setErroredSrc] = useState<string | null>(null);
    const imageError = erroredSrc === imageSrc;

    return (
        <motion.div
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col h-full"
        >
            {/* Image Container */}
            <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                {imageSrc && !imageError ? (
                    <Image
                        src={imageSrc}
                        alt={car.model}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        onError={() => setErroredSrc(imageSrc)}
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                        No image
                    </div>
                )}
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold shadow-sm text-slate-900">
                    {car.category}
                </div>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{car.model}</h3>
                    <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{car.rating}</span>
                    </div>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-y-2 text-sm text-slate-500 mb-6">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4" />
                        <span>{car.year}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Gauge className="w-4 h-4" />
                        <span>{car.transmission}</span>
                    </div>
                </div>

                {/* Price & Action */}
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider">Daily Rate</p>
                        <p className="text-lg font-bold text-accent">
                            PKR {car.pricePerDay.toLocaleString()}
                        </p>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => onBook ? onBook(car) : router.push('/cars')}
                        className="rounded-lg"
                    >
                        Book <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};
