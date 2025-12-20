import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') {
        return new NextResponse('Unauthorized', { status: 401 });
    }

    const tickets = await prisma.supportTicket.findMany({
        where: {
            status: { not: 'CLOSED' }
        },
        include: {
            user: {
                select: { name: true, email: true }
            },
            messages: {
                orderBy: { createdAt: 'asc' }
            }
        },
        orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json(tickets);
}
