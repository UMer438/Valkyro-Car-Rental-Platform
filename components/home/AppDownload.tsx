"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Apple, Play } from "lucide-react";

export const AppDownload = () => {
    return (
        <section className="py-24 bg-slate-950 overflow-hidden relative">
            <div className="container px-4 mx-auto">
                <div className="flex flex-col md:flex-row items-center justify-between gap-12">

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="flex-1 text-center md:text-left space-y-8"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                            Download our <br />
                            <span className="text-emerald-500">mobile app</span> ⚡️
                        </h2>
                        <p className="text-slate-400 text-lg max-w-md mx-auto md:mx-0">
                            Get exclusive access to deals, manage your bookings on the go, and track your car in real-time.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                            <Button className="h-14 px-8 rounded-xl bg-white text-slate-900 hover:bg-slate-200">
                                <Apple className="w-5 h-5 mr-2 fill-current" />
                                <div className="text-left">
                                    <div className="text-[10px] uppercase font-bold text-slate-500 leading-none mb-0.5">Download on the</div>
                                    <div className="font-bold text-base leading-none">App Store</div>
                                </div>
                            </Button>
                            <Button variant="outline" className="h-14 px-8 rounded-xl border-slate-700 text-white hover:bg-slate-800 hover:text-white">
                                <Play className="w-5 h-5 mr-2 fill-current" />
                                <div className="text-left">
                                    <div className="text-[10px] uppercase font-bold text-slate-400 leading-none mb-0.5">Get it on</div>
                                    <div className="font-bold text-base leading-none">Google Play</div>
                                </div>
                            </Button>
                        </div>
                    </motion.div>

                    {/* Mobile App Mockup */}
                    <div className="flex-1 w-full flex justify-center lg:justify-end relative">
                        {/* Glow Effect */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-emerald-500/20 blur-[100px] rounded-full" />

                        <div className="relative w-[280px] h-[580px] bg-slate-900 rounded-[3rem] border-8 border-slate-800 shadow-2xl shadow-emerald-900/20 overflow-hidden rotate-[-6deg] hover:rotate-0 transition-transform duration-500">
                            {/* Screen Content */}
                            <div className="absolute inset-0 bg-slate-950">
                                {/* Top Bar */}
                                <div className="h-14 bg-slate-900 flex items-center justify-center border-b border-slate-800">
                                    <span className="text-white font-bold tracking-tight">Valkyro</span>
                                </div>
                                {/* Map Preview */}
                                <div className="h-1/2 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80')] bg-cover bg-center grayscale opacity-60" />
                                {/* Booking Card */}
                                <div className="p-6 space-y-4">
                                    <div className="h-2 w-12 bg-slate-800 rounded-full mx-auto mb-4" />
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-12 bg-slate-800 rounded-lg" />
                                        <div>
                                            <div className="h-3 w-24 bg-slate-800 rounded-full mb-2" />
                                            <div className="h-2 w-16 bg-slate-800 rounded-full" />
                                        </div>
                                    </div>
                                    <div className="space-y-2 mt-4">
                                        <div className="h-2 w-full bg-slate-800/50 rounded-full" />
                                        <div className="h-2 w-full bg-slate-800/50 rounded-full" />
                                    </div>
                                    <div className="mt-8">
                                        <div className="h-10 w-full bg-emerald-600 rounded-xl" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};
