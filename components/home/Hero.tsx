"use client";

import { motion } from "framer-motion";
import { SearchWidget } from "./SearchWidget";
import Image from "next/image";

export const Hero = ({ isLoggedIn = false }: { isLoggedIn?: boolean }) => {
    return (
        <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center pt-20 pb-20 overflow-hidden bg-slate-950">

            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-black/60 z-10" /> {/* Dark Overlay for Image */}
                <Image
                    src="https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=1920"
                    alt="Luxury Car Background"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/50 z-20" />
            </div>

            {/* Hero Content */}
            <div className="relative z-30 w-full max-w-5xl mx-auto px-4 flex flex-col items-center text-center mt-[-100px]">

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="mb-6"
                >
                    <span className="text-emerald-400 font-medium tracking-[0.3em] uppercase text-xs md:text-sm border border-emerald-500/30 px-6 py-2 rounded-full bg-emerald-950/30 backdrop-blur-md">
                        Premium Car Rental
                    </span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                    className="text-5xl md:text-7xl lg:text-8xl font-bold text-white tracking-tight mb-8 leading-tight drop-shadow-2xl"
                >
                    Redefining the <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-emerald-400">
                        Art of Motion
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed mb-12 drop-shadow-md"
                >
                    Experience the ultimate freedom with our verified fleet.
                    <span className="hidden md:inline"> Whether for business or leisure, elevate your journey with Valkyro.</span>
                </motion.p>

            </div>

            {/* Overlapping Search Widget */}
            {isLoggedIn && (
                <div className="relative z-30 w-full px-4 mt-8 md:mt-12">
                    <SearchWidget />
                </div>
            )}

        </section>
    );
};
