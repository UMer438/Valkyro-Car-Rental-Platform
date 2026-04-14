import { prisma } from "@/lib/prisma";
import { CarsClientWrap } from "@/components/cars/CarsClientWrap";
import type { Car } from "@/types/car";
import { Navbar } from "@/components/Navbar";
import { unstable_cache } from "next/cache";

export const dynamic = "force-dynamic";

const getAvailableCars = unstable_cache(
    async () =>
        prisma.car.findMany({
            where: { status: "AVAILABLE" },
            orderBy: { createdAt: "desc" },
        }),
    ["cars-available"],
    { revalidate: 10, tags: ["cars"] }
);

export default async function CarsPage() {
    // Fetch from DB
    const dbCars = await getAvailableCars();

    // Map to UI Type
    const cars: Car[] = dbCars.map((car) => ({
        id: car.id,
        make: car.make,
        model: car.model,
        year: car.year,
        category: car.category.toString(),
        transmission: car.transmission as "Automatic" | "Manual",
        fuelType: car.fuelType || "Petrol",
        seats: car.seats || 4,
        image: car.imageUrl,
        pricePerDay: car.rateSelfDrive, // Default to self drive for display
        status: "AVAILABLE"
    }));

    return (
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <Navbar fixed />
            <div className="pt-24 pb-20 px-4 md:px-8">
                <CarsClientWrap cars={cars} />
            </div>
        </main>
    );
}
