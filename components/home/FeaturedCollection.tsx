import { prisma } from "@/lib/prisma";
import { FeaturedCollectionClient } from "./FeaturedCollectionClient";
import { Car } from "@prisma/client";
import { unstable_cache } from "next/cache";

const getFeaturedCars = unstable_cache(
    async () =>
        prisma.car.findMany({
            orderBy: { createdAt: "desc" },
            take: 12, // Enough to populate tabs
        }),
    ["featured-collection-cars"],
    { revalidate: 30, tags: ["cars"] }
);

export async function FeaturedCollection({ isLoggedIn }: { isLoggedIn: boolean }) {
    let cars: Car[] = [];
    try {
        cars = await getFeaturedCars();
    } catch (error) {
        console.error("Failed to fetch featured collection:", error);
    }

    return (
        <section className="py-24 bg-slate-950">
            <div className="container px-4 mx-auto">
                <FeaturedCollectionClient cars={cars} isLoggedIn={isLoggedIn} />
            </div>
        </section>
    );
}
