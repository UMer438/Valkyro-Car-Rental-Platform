import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminAccess } from "@/lib/admin-auth";

type MaintenanceUrgency = "LOW" | "MEDIUM" | "HIGH";

export async function GET(req: Request) {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const url = new URL(req.url);
    const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "10", 10) || 10, 1), 50);

    const now = new Date();
    const horizon = new Date(now);
    horizon.setDate(horizon.getDate() + 30);

    const cars = await prisma.car.findMany({
        where: {
            OR: [
                { status: "MAINTENANCE" },
                { maintenanceDueAt: { not: null, lte: horizon } },
            ],
        },
        select: {
            id: true,
            make: true,
            model: true,
            plateNumber: true,
            status: true,
            maintenanceDueAt: true,
            maintenanceReason: true,
            maintenanceUrgency: true,
            maintenanceStartedAt: true,
        },
        take: 200,
    });

    const urgencyRank: Record<MaintenanceUrgency, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

    const items = cars
        .map((c) => ({
            carId: c.id,
            carLabel: `${c.make} ${c.model} (${c.plateNumber})`,
            make: c.make,
            model: c.model,
            plateNumber: c.plateNumber,
            status: c.status,
            dueAt: c.maintenanceDueAt ? c.maintenanceDueAt.toISOString() : null,
            startedAt: c.maintenanceStartedAt ? c.maintenanceStartedAt.toISOString() : null,
            reason: c.maintenanceReason,
            urgency: c.maintenanceUrgency as MaintenanceUrgency | null,
        }))
        .sort((a, b) => {
            // In-progress maintenance first
            const aIn = a.status === "MAINTENANCE" ? 0 : 1;
            const bIn = b.status === "MAINTENANCE" ? 0 : 1;
            if (aIn !== bIn) return aIn - bIn;

            // Then by due date (soonest first)
            const aDue = a.dueAt ? new Date(a.dueAt).getTime() : Number.POSITIVE_INFINITY;
            const bDue = b.dueAt ? new Date(b.dueAt).getTime() : Number.POSITIVE_INFINITY;
            if (aDue !== bDue) return aDue - bDue;

            // Then by urgency
            const aUrg = a.urgency ? urgencyRank[a.urgency] : 999;
            const bUrg = b.urgency ? urgencyRank[b.urgency] : 999;
            return aUrg - bUrg;
        })
        .slice(0, limit);

    return NextResponse.json({ items, horizonDays: 30 });
}

