import { prisma } from "@/lib/prisma";
import { FeaturedCollectionClient } from "./FeaturedCollectionClient";
import { Car } from "@prisma/client";
import { auth } from "@/auth";

export async function FeaturedCollection() {
    const session = await auth();
    let cars: Car[] = [];
    try {
        cars = await prisma.car.findMany({
            orderBy: { createdAt: 'desc' },
            take: 12 // Fetch enough to populate tabs
        });
    } catch (error) {
        console.error("Failed to fetch featured collection:", error);
    }

    return (
        <section className="py-24 bg-slate-950">
            <div className="container px-4 mx-auto">
                <FeaturedCollectionClient cars={cars} isLoggedIn={!!session} />
            </div>
        </section>
    );
}
