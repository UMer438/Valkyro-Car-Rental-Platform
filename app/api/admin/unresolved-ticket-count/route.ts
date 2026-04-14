import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const count = await prisma.supportTicket.count({
    where: {
      status: { in: ["OPEN", "WAITING_FOR_HUMAN"] },
    },
  });

  return NextResponse.json({ count });
}

