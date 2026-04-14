import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ updates: [] });

  const { searchParams } = new URL(req.url);
  const since = Number(searchParams.get("since") ?? "0");
  const sinceDate = new Date(Number.isFinite(since) ? since : 0);

  const updates = await prisma.booking.findMany({
    where: {
      userId,
      updatedAt: { gt: sinceDate },
      status: {
        in: ["CONFIRMED", "REJECTED", "CANCELLED"],
      },
    },
    select: {
      id: true,
      status: true,
      bookingNumber: true,
      car: {
        select: {
          make: true,
          model: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ updates });
}

