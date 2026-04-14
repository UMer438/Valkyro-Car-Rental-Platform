import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkAdminAccess } from "@/lib/admin-auth";

export async function GET() {
    const isAdmin = await checkAdminAccess();
    if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const cars = await prisma.car.findMany({
        select: {
            id: true,
            make: true,
            model: true,
            plateNumber: true,
            status: true,
        },
        orderBy: { createdAt: "desc" },
        take: 200,
    });

    return NextResponse.json({ cars });
}

