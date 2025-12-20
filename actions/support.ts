'use server';

import { prisma } from '@/lib/prisma';
import { TicketStatus, MessageSender } from '@prisma/client';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

export async function createTicket(message: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Unauthorized');

    // Check for existing open ticket
    let ticket = await prisma.supportTicket.findFirst({
        where: {
            userId: session.user.id,
            status: { notIn: [TicketStatus.CLOSED, TicketStatus.RESOLVED] },
        },
    });

    if (!ticket) {
        ticket = await prisma.supportTicket.create({
            data: {
                userId: session.user.id,
                status: TicketStatus.OPEN,
            },
        });
    }

    // Add user message
    await prisma.supportMessage.create({
        data: {
            ticketId: ticket.id,
            content: message,
            sender: MessageSender.USER,
        },
    });

    revalidatePath('/admin/support');
    return ticket;
}

export async function getOpenTicket() {
    const session = await auth();
    if (!session?.user?.id) return null;

    return prisma.supportTicket.findFirst({
        where: {
            userId: session.user.id,
            status: { notIn: [TicketStatus.CLOSED, TicketStatus.RESOLVED] },
        },
        include: {
            messages: {
                orderBy: { createdAt: 'asc' },
            },
        },
    });
}

export async function handOffToHuman(ticketId: string) {
    await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status: TicketStatus.WAITING_FOR_HUMAN },
    });
    revalidatePath('/admin/support');
}

export async function sendAdminMessage(ticketId: string, content: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') throw new Error('Unauthorized');

    await prisma.supportMessage.create({
        data: {
            ticketId,
            content,
            sender: MessageSender.ADMIN,
        },
    });

    // Optionally reset status to OPEN or keep as WAITING depending on workflow. 
    // Let's keep it WAITING_FOR_HUMAN until explicitly resolved or maybe OPEN if conversational?
    // Usually if admin replies, it's back to user.

    revalidatePath('/admin/support');
}

export async function resolveTicket(ticketId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') throw new Error('Unauthorized');

    await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status: TicketStatus.RESOLVED }
    });
    revalidatePath('/admin/support');
}
