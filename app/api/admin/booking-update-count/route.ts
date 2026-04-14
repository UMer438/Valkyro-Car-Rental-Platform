import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const since = Number(searchParams.get("since") ?? "0");
  const sinceDate = new Date(Number.isFinite(since) ? since : 0);

  const count = await prisma.booking.count({
    where: {
      updatedAt: { gt: sinceDate },
    },
  });

  return NextResponse.json({ count });
}

