"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Tags, Clock } from "lucide-react";

const benefits = [
    {
        icon: ShieldCheck,
        title: "Quality Choice",
        description: "We offer a wide range of high-quality vehicles to suit your needs and preferences. All verified and inspected."
    },
    {
        icon: Tags,
        title: "Affordable Prices",
        description: "Our rental rates are highly competitive, ensuring you get the best value for your money without compromise."
    },
    {
        icon: Clock,
        title: "Convenient Booking",
        description: "Our user-friendly platform allows you to book your desired car in just a few clicks, 24/7 support included."
    }
];

export const ServicesBenefits = () => {
    return (
        <section className="py-24 bg-slate-950 text-white relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />

            <div className="container px-4 mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className="text-3xl md:text-5xl font-bold mb-4">Our Services & Benefits</h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">
                        Experience the difference with our premium car rental service. <br className="hidden md:block" />
                        We prioritize your comfort, safety, and satisfaction.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                    {benefits.map((benefit, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.2, duration: 0.5 }}
                            className="text-center group"
                        >
                            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center group-hover:border-emerald-500/50 group-hover:bg-emerald-500/10 transition-all duration-300">
                                <benefit.icon className="w-8 h-8 text-white group-hover:text-emerald-500 transition-colors duration-300" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
                            <p className="text-slate-400 leading-relaxed text-sm md:text-base">
                                {benefit.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
