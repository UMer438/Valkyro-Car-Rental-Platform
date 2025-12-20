"use client";

import { motion } from "framer-motion";
import { Search, CalendarCheck, Car } from "lucide-react";

const steps = [
    {
        icon: Search,
        title: "Choose and select",
        description: "Choose from our wide range of premium cars, select the one that fits your needs."
    },
    {
        icon: CalendarCheck,
        title: "Book and confirm",
        description: "Pick your dates and book your car instantly. We'll confirm your booking in minutes."
    },
    {
        icon: Car,
        title: "Enjoy your ride",
        description: "Pick up your car or get it delivered. Enjoy the freedom of the open road."
    }
];

export const HowItWorks = () => {
    return (
        <div className="space-y-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
            >
                <div className="inline-flex items-center gap-2 mb-4">
                    <span className="w-8 h-px bg-emerald-500"></span>
                    <span className="text-emerald-500 font-bold uppercase tracking-widest text-xs">Process</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">How it works</h2>
                <p className="text-slate-400 leading-relaxed">
                    We&apos;ve simplified the car rental experience to just three easy steps. No paperwork, no hidden fees, just drive.
                </p>
            </motion.div>

            <div className="space-y-10">
                {steps.map((step, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.2 }}
                        className="flex gap-6 group"
                    >
                        <div className="relative shrink-0">
                            <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:bg-emerald-500/10 group-hover:border-emerald-500/30 transition-all duration-300">
                                <step.icon className="w-6 h-6 text-white group-hover:text-emerald-500 transition-colors duration-300" />
                            </div>
                            {index !== steps.length - 1 && (
                                <div className="absolute top-14 left-7 w-px h-16 bg-gradient-to-b from-slate-800 to-transparent -mb-8 -ml-px mt-4" />
                            )}
                        </div>
                        <div className="pt-2">
                            <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                            <p className="text-slate-400 leading-relaxed text-sm">
                                {step.description}
                            </p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};
