"use client";

import { useState, useEffect } from "react";
import { Car } from "@prisma/client";
import { HomeCarCard } from "./HomeCarCard";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { RentalModal } from "./RentalModal";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

interface FeaturedCollectionClientProps {
    cars: Car[];
    isLoggedIn: boolean;
}

export const FeaturedCollectionClient = ({ cars, isLoggedIn }: FeaturedCollectionClientProps) => {
    // Derive unique categories from cars and add "All"
    const categories = ["All", ...Array.from(new Set(cars.map(c => c.category || "Standard")))];
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [activeTab, setActiveTab] = useState("All");
    const [selectedCar, setSelectedCar] = useState<Car | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [itemsToShow, setItemsToShow] = useState(3);
    const [isTransitioning, setIsTransitioning] = useState(true);

    const handleRent = (car: Car) => {
        if (!isLoggedIn) {
            toast.error("Please login to book a ride");
            return;
        }

        if (car.status !== "AVAILABLE") {
            toast.error("This car is currently unavailable for booking.");
            return;
        }
        setSelectedCar(car);
        setIsModalOpen(true);
    };

    // Filter cars based on tab
    const filteredCars = activeTab === "All"
        ? cars
        : cars.filter(c => c.category === activeTab);

    // Create massive buffer for seamless infinite loop
    // We duplicate the list 4 times to ensure we never see blank space
    // even if the reset logic is slightly delayed or if itemsToShow is fractional.
    const extendedCars = [
        ...filteredCars,
        ...filteredCars,
        ...filteredCars,
        ...filteredCars
    ];

    // Responsiveness
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) setItemsToShow(1);
            else if (window.innerWidth < 1024) setItemsToShow(2);
            else setItemsToShow(3);
        };
        handleResize(); // Init
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Handle seamless loop reset
    const handleTransitionEnd = () => {
        if (currentIndex >= filteredCars.length) {
            setIsTransitioning(false);
            setCurrentIndex(0);
            // Force reflow/next tick to re-enable transition
            setTimeout(() => setIsTransitioning(true), 50);
        }
    };

    // Auto-scroll effect
    useEffect(() => {
        if (isPaused || filteredCars.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => {
                // If we are already at the end reset point, we shouldn't increment further blindly
                // But normally we loop.
                // If the user manually navigated to end, we just loop naturally.
                if (prev >= filteredCars.length) return 0;
                return prev + 1;
            });
        }, 3000);

        return () => clearInterval(interval);
    }, [isPaused, filteredCars.length]); // Removed currentIndex dependency to rely on prev



    const nextSlide = () => {
        if (currentIndex >= filteredCars.length) return;
        setCurrentIndex((prev) => prev + 1);
    };

    const prevSlide = () => {
        if (currentIndex <= 0) {
            setIsTransitioning(false);
            setCurrentIndex(filteredCars.length);
            setTimeout(() => {
                setIsTransitioning(true);
                setCurrentIndex(filteredCars.length - 1);
            }, 50);
        } else {
            setCurrentIndex((prev) => prev - 1);
        }
    };

    return (
        <div className="w-full max-w-7xl mx-auto px-4">
            {/* Header & Tabs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
                <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                        Our Impressive Collection
                    </h2>
                    <p className="text-slate-400">
                        Curated for those who demand excellence.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveTab(cat)}
                            className={cn(
                                "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 border",
                                activeTab === cat
                                    ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-600/20"
                                    : "bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Carousel Container */}
            <div
                key={activeTab} // Resets state automatically when tab changes
                className="relative group"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
            >
                {/* Navigation Buttons (visible on hover) */}
                <button
                    onClick={prevSlide}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-emerald-600 text-white p-3 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all -ml-4 md:-ml-6"
                    disabled={filteredCars.length <= itemsToShow}
                >
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                    onClick={nextSlide}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-emerald-600 text-white p-3 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all -mr-4 md:-mr-6"
                    disabled={filteredCars.length <= itemsToShow}
                >
                    <ChevronRight className="w-6 h-6" />
                </button>

                {/* Viewport */}
                <div className="overflow-hidden py-4">
                    <div
                        className="flex"
                        style={{
                            transform: `translateX(-${currentIndex * (100 / itemsToShow)}%)`,
                            transition: isTransitioning ? 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' : 'none'
                        }}
                        onTransitionEnd={handleTransitionEnd}
                    >
                        {extendedCars.map((car, index) => (
                            <div
                                key={`${car.id}-${index}`}
                                style={{ width: `${100 / itemsToShow}%` }}
                                className="flex-shrink-0 px-4"
                            >
                                <HomeCarCard car={car} onRent={handleRent} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {filteredCars.length === 0 && (
                <div className="text-center py-20 text-slate-400">
                    <p>No cars found in this category.</p>
                </div>
            )}

            {/* View Whole Fleet Button */}
            <div className="mt-12 text-center">
                <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-700 text-slate-300 hover:text-white hover:border-emerald-500 hover:bg-emerald-500/10 rounded-full px-8"
                    onClick={() => {
                        if (!isLoggedIn) {
                            toast.error("Please login to view our fleet");
                            return;
                        }
                        window.location.href = '/cars';
                    }}
                >
                    View Whole Fleet <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
            </div>

            <RentalModal
                car={selectedCar}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
};
