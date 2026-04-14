"use client";

import { useState } from "react";
import type { Car } from "@/types/car";
import { CarCard } from "@/components/cars/CarCard";
import { SelectionModal } from "@/components/cars/SelectionModal";
import { MotionWrapper } from "@/components/ui/MotionWrapper";
import { useRouter } from "next/navigation";

interface CarsClientWrapProps {
    cars: Car[];
}

export function CarsClientWrap({ cars }: CarsClientWrapProps) {
    const [selectedCar, setSelectedCar] = useState<Car | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const router = useRouter();

    const handleBook = (car: Car) => {
        setSelectedCar(car);
        setIsModalOpen(true);
    };

    const handleSelectOption = (option: "driver" | "self") => {
        setIsModalOpen(false);

        // Store selection in URL query params for now to pass to next pages
        // In a real app we might use Context or specific API calls here
        const query = new URLSearchParams({
            carId: selectedCar?.id || "",
            mode: option
        }).toString();

        if (option === "self") {
            router.push(`/verification?${query}`);
        } else {
            router.push(`/checkout?${query}`);
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-12">
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                    Available Vehicles
                </h1>
                <p className="text-slate-500 max-w-2xl">
                    Choose from our fleet of inspected and certified vehicles.
                    Real-time availability from our database.
                </p>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {cars.map((car, index) => (
                    <MotionWrapper key={car.id} delay={index * 0.1}>
                        <CarCard car={car} onBook={handleBook} />
                    </MotionWrapper>
                ))}
            </div>

            {/* Modal */}
            <SelectionModal
                isOpen={isModalOpen}
                selectedCar={selectedCar}
                onClose={() => setIsModalOpen(false)}
                onSelectOption={handleSelectOption}
            />
        </div>
    );
}
