"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const slides = [
    {
        id: 1,
        image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop",
        title: <>You belong <br /> <span className="text-emerald-500">Everywhere.</span></>,
        description: "Boundaries are for the ordinary. You are here to command the extraordinary.",
        tag: "DRIVE YOUR LEGACY"
    },
    {
        id: 2,
        image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?q=80&w=2664&auto=format&fit=crop",
        title: <>Precision in <br /> <span className="text-emerald-500">Every Motion.</span></>,
        description: "Engineered for perfection. Feel the road respond to your every command.",
        tag: "PURE PERFORMANCE"
    },
    {
        id: 3,
        image: "https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=2070&auto=format&fit=crop",
        title: <>Luxury Beyond <br /> <span className="text-emerald-500">Imagination.</span></>,
        description: "Immerse yourself in a world of comfort and sophistication exclusively yours.",
        tag: "UNCOMPROMISED COMFORT"
    }
];

export const CompressedValues = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    // Auto-play
    useEffect(() => {
        if (isPaused) return;

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 5000); // Change every 5 seconds

        return () => clearInterval(timer);
    }, [isPaused]);

    const next = () => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
    };

    const prev = () => {
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    };

    return (
        <div
            className="relative w-full h-full min-h-[600px] rounded-[2rem] overflow-hidden group bg-slate-900 border border-slate-800"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >

            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1 }}
                    className="absolute inset-0"
                >
                    {/* Background Layer */}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-700 z-10" />
                    <Image
                        src={slides[currentIndex].image}
                        alt="Slide Background"
                        fill
                        className="object-cover"
                        priority
                    />
                </motion.div>
            </AnimatePresence>

            {/* Navigation Controls */}
            <div className="absolute top-6 right-6 z-30 flex gap-2">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={prev}
                    className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white hover:bg-emerald-600 hover:text-white transition-all p-0"
                >
                    <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={next}
                    className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white hover:bg-emerald-600 hover:text-white transition-all p-0"
                >
                    <ChevronRight className="w-5 h-5" />
                </Button>
            </div>

            {/* Content Content - Positioned Bottom Left */}
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 z-20">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="bg-black/60 backdrop-blur-md border border-white/10 p-6 md:p-10 rounded-3xl"
                    >
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tighter">
                            {slides[currentIndex].title}
                        </h2>
                        <p className="text-lg text-slate-200 font-light leading-relaxed mb-6">
                            {slides[currentIndex].description}
                        </p>
                        <div className="inline-flex items-center gap-2 text-white font-bold tracking-wider text-sm border-b border-emerald-500 pb-1">
                            {slides[currentIndex].tag}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Pagination Indicators */}
            <div className="absolute bottom-6 right-8 z-30 flex gap-2">
                {slides.map((_, index) => (
                    <div
                        key={index}
                        className={`h-1.5 rounded-full transition-all duration-300 ${index === currentIndex ? "w-8 bg-emerald-500" : "w-2 bg-white/30"
                            }`}
                    />
                ))}
            </div>

        </div>
    );
};
