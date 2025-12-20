"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

const testimonials = [
    {
        id: 1,
        content: "I was really impressed with the level of service. The process was smooth, and the car was in excellent condition.",
        author: "Lukman Hussain",
        role: "Verified Client",
        image: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80"
    },
    {
        id: 2,
        content: "Valkyro provided an exceptional experience. The fleet is top-notch and the support team went above and beyond.",
        author: "Sarah Jenkins",
        role: "Business Traveler",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80"
    },
    {
        id: 3,
        content: "Best rental service hands down. Clean cars, transparent pricing, and the booking app is super easy to use.",
        author: "Ahmed Khan",
        role: "Frequent Flyer",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80"
    }
];

export const Testimonials = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const next = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    const prev = () => setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

    useEffect(() => {
        if (isPaused) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % testimonials.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [isPaused]);

    return (
        <section className="py-24 bg-slate-950 border-t border-slate-900">
            <div className="container px-4 mx-auto max-w-4xl">

                <div className="flex items-center justify-between mb-12">
                    <h2 className="text-3xl font-bold text-white">What Our Customers Say</h2>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={prev} className="rounded-full w-10 h-10 p-0 border-slate-800 text-white hover:bg-slate-800 hover:text-white">
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={next} className="rounded-full w-10 h-10 p-0 border-slate-800 text-white hover:bg-slate-800 hover:text-white">
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                <div
                    className="min-h-[300px] relative"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.4 }}
                            className="bg-slate-900 p-8 md:p-12 rounded-[2rem] border border-slate-800"
                        >
                            <Quote className="w-10 h-10 text-emerald-500/20 mb-6" />

                            <p className="text-xl md:text-2xl font-light text-slate-300 leading-relaxed mb-8 italic">
                                &quot;{testimonials[currentIndex].content}&quot;
                            </p>

                            <div className="flex items-center gap-4">
                                <Avatar className="w-12 h-12 border-2 border-slate-800 shadow-sm">
                                    <AvatarImage src={testimonials[currentIndex].image} />
                                    <AvatarFallback>{testimonials[currentIndex].author[0]}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <h4 className="font-bold text-white">{testimonials[currentIndex].author}</h4>
                                    <p className="text-sm text-slate-500">{testimonials[currentIndex].role}</p>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

            </div>
        </section>
    );
};
