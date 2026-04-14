import { prisma } from "@/lib/prisma";
import { CheckoutClientWrap } from "@/components/checkout/CheckoutClientWrap";
import type { Car } from "@/types/car";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface CheckoutPageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

import { auth } from "@/auth";

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
    // Await searchParams before accessing properties
    const resolvedSearchParams = await searchParams;
    const carId = resolvedSearchParams?.carId as string;
    const mode = (resolvedSearchParams?.mode as "self" | "driver") || "self";

    if (!carId) {
        redirect("/cars");
    }

    const session = await auth();

    const dbCar = await prisma.car.findUnique({
        where: { id: carId }
    });

    if (!dbCar) {
        redirect("/cars");
    }

    // Map to UI Type
    const car: Car = {
        id: dbCar.id,
        make: dbCar.make,
        model: dbCar.model,
        year: dbCar.year,
        category: dbCar.category.toString(),
        transmission: dbCar.transmission,
        fuelType: dbCar.fuelType || "Petrol",
        seats: dbCar.seats || 4,
        image: dbCar.imageUrl,
        pricePerDay: dbCar.rateSelfDrive,
        status: "AVAILABLE" // Normalized to string
    };

    return (
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-20 px-4 md:px-8">
            <CheckoutClientWrap
                car={car}
                mode={mode}
                user={session?.user}
                searchParams={resolvedSearchParams}
            />
        </main>
    );
}
