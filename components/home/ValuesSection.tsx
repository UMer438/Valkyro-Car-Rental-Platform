"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import Image from "next/image";

export function ValuesSection() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    });

    // Smooth scroll progress
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 50, damping: 20, restDelta: 0.001 }); // Softer spring

    // Scene 1: "The Struggle" (0% - 50%)
    // Background: Dark/Rainy -> Opacity down (Slower transition: 0.4 to 0.6)
    const bg1Opacity = useTransform(smoothProgress, [0, 0.4, 0.6], [1, 1, 0]);
    // Text: Static & Visible from start. Fades out smoothly with the background.
    const text1X = useTransform(smoothProgress, [0, 1], [0, 0]); // No movement
    const text1Opacity = useTransform(smoothProgress, [0, 0.4, 0.6], [1, 1, 0]);

    // Scene 2: "The Ideology" (50% - 100%)
    // Background: Bright/Open -> Opacity up (Slower transition: 0.4 to 0.6)
    const bg2Opacity = useTransform(smoothProgress, [0.4, 0.6, 1], [0, 1, 1]);
    // Text: Slide IN from Right slowly as BG fades in
    const text2X = useTransform(smoothProgress, [0.4, 0.7, 0.9], [100, 0, 0]);
    const text2Opacity = useTransform(smoothProgress, [0.4, 0.6, 1], [0, 1, 1]);


    return (
        <section ref={containerRef} className="relative h-[600vh] bg-slate-950"> {/* Even Taller for Slower Scroll */}
            <div className="sticky top-0 h-screen overflow-hidden">

                {/* --- BACKGROUND LAYERS --- */}

                {/* BG 1: Dark / Stormy / Tunnel */}
                <motion.div style={{ opacity: bg1Opacity }} className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-black/60 z-10" /> {/* Overlay */}
                    <Image
                        src="https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=2070&auto=format&fit=crop"
                        alt="Tunnel"
                        fill
                        className="object-cover"
                    />
                </motion.div>

                {/* BG 2: Bright / Open Road / Mountain */}
                <motion.div style={{ opacity: bg2Opacity }} className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-black/20 z-10" /> {/* Overlay */}
                    <Image
                        src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop"
                        alt="Open Road"
                        fill
                        className="object-cover"
                    />
                </motion.div>


                {/* --- CONTENT LAYERS --- */}

                <div className="relative z-20 h-full flex items-center justify-center px-4 md:px-20">

                    {/* Text 1: The Struggle (From Left) */}
                    <motion.div
                        style={{ x: text1X, opacity: text1Opacity }}
                        className="absolute left-4 md:left-20 max-w-2xl"
                    >
                        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 md:p-12 rounded-3xl shadow-2xl">
                            <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tighter">
                                No matter what <br /> <span className="text-slate-400">others say.</span>
                            </h2>
                            <p className="text-lg text-slate-300 font-light leading-relaxed">
                                They tell you to slow down. They tell you to fit in.
                                But the noise of the world is just background static to your ambition.
                            </p>
                        </div>
                    </motion.div>

                    {/* Text 2: The Ideology (From Right) */}
                    <motion.div
                        style={{ x: text2X, opacity: text2Opacity }}
                        className="absolute right-4 md:right-20 max-w-2xl text-right"
                    >
                        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-3xl shadow-2xl">
                            <h2 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter">
                                You belong <br /> <span className="text-primary">Everywhere.</span>
                            </h2>
                            <p className="text-xl text-slate-200 font-light leading-relaxed">
                                Boundaries are for the ordinary. You are here to command the extraordinary.
                                <br /><br />
                                <span className="text-primary font-bold">Drive Your Legacy.</span>
                            </p>
                        </div>
                    </motion.div>

                </div>

            </div>

            {/* Scroll Hint */}
            <motion.div
                style={{ opacity: useTransform(scrollYProgress, [0, 0.1], [1, 0]) }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50 text-sm animate-bounce z-30"
            >
                Scroll to Experience
            </motion.div>

        </section>
    );
}
