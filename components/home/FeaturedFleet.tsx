import { prisma } from "@/lib/prisma";
import { CarCard } from "@/components/cars/CarCard"; // Assuming we have a card or will adapt
import { Button } from "@/components/ui/button";
import { Car } from "@prisma/client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export async function FeaturedFleet() {
    // Fetch ALL cars, ordered nicely.
    // Wrapped in try/catch to prevent page crash if DB is unreachable.
    let cars: Car[] = [];
    try {
        cars = await prisma.car.findMany({
            orderBy: { createdAt: 'desc' },
            take: 6
        });
    } catch (error) {
        console.error("Failed to fetch featured fleet:", error);
    }

    return (
        <section className="relative z-10 pt-32 pb-32 bg-slate-50 dark:bg-slate-900 border-t border-white/10"> {/* Professional Spacing: pt-32 */}
            <div className="container px-4 mx-auto">
                <div className="mb-16 space-y-6 text-left"> {/* Explicit Left Align */}
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tighter">
                        The Featured Collection
                    </h2>
                    <p className="text-lg text-slate-500 max-w-2xl leading-relaxed">
                        A curated selection of the world&apos;s finest engineering. <br className="hidden md:block" />
                        Available for those who demand excellence.
                    </p>
                </div>

                <div className="flex justify-end mb-8">
                    <Link href="/cars">
                        <Button variant="outline" size="lg" className="rounded-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
                            View Inventory
                        </Button>
                    </Link>
                </div>

                {cars.length === 0 ? (
                    <div className="text-center py-20 text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-3xl">
                        <p>No vehicles currently in the fleet.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {cars.map((car) => (
                            <CarCard
                                key={car.id}
                                car={{
                                    ...car,
                                    image: car.imageUrl,
                                    pricePerDay: car.rateSelfDrive,
                                    category: car.category,
                                    transmission: car.transmission,
                                    fuelType: car.fuelType || "Petrol",
                                    seats: car.seats || 4,
                                    rates: {
                                        selfDrive: car.rateSelfDrive,
                                        withDriver: car.rateWithDriver
                                    }
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
