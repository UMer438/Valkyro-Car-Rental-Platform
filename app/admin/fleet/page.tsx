import { prisma } from "@/lib/prisma";
import { FleetTable } from "@/components/admin/fleet/FleetTable";
import { AddCarSheet } from "@/components/admin/fleet/AddCarSheet";
import { Car, CarStatus } from "@/types/car";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminFleetPage() {
    const session = await auth();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((session?.user as any)?.role !== "ADMIN") return redirect("/");

    const dbCars = await prisma.car.findMany({
        orderBy: { createdAt: 'desc' }
    });

    // Map DB cars to UI Type
    const cars: Car[] = dbCars.map(c => ({
        id: c.id,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        fleetNumber: (c as any).fleetNumber,
        make: c.make,
        model: c.model,
        year: c.year,
        category: c.category.toString(),
        transmission: c.transmission,
        fuelType: c.fuelType || "Petrol",
        seats: c.seats || 4,
        image: c.imageUrl,
        pricePerDay: c.rateSelfDrive,
        status: c.status as CarStatus, // Ensure casing matches
        rating: 5.0, // Default constant as DB doesn't have it yet
        reviews: 0,
        plateNumber: c.plateNumber,
        rates: {
            selfDrive: c.rateSelfDrive,
            withDriver: c.rateWithDriver
        }
    }));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Fleet Management</h1>
                    <p className="text-slate-500">Manage your inventory, pricing, and availability.</p>
                </div>
                {/* Add Car Button Wrapper */}
                <AddCarSheet />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-1">
                <FleetTable data={cars} />
            </div>
        </div>
    )
}
