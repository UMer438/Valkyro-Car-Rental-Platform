import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return new NextResponse("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const bookingId = (searchParams.get("id") ?? "").trim();
  if (!bookingId) return new NextResponse("Missing booking id", { status: 400 });

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, userId },
    select: {
      id: true,
      bookingNumber: true,
      status: true,
      paymentMethod: true,
      paymentStatus: true,
      amountPaid: true,
      discount: true,
      totalAmount: true,
      type: true,
      baseRate: true,
      driverFee: true,
      securityDeposit: true,
      totalDays: true,
      startDate: true,
      endDate: true,
      assignedDriverId: true,
      assignedDriverName: true,
      updatedAt: true,
      car: {
        select: {
          make: true,
          model: true,
          plateNumber: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });

  if (!booking) return new NextResponse("Not found", { status: 404 });

  return NextResponse.json({ booking });
}

