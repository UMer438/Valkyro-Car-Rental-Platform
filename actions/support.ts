'use server';

import { prisma } from '@/lib/prisma';
import { TicketStatus, MessageSender } from '@prisma/client';
import { auth } from '@/auth';
import { revalidatePath } from 'next/cache';

export async function createTicket() {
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

export async function getLastTicket() {
    const session = await auth();
    if (!session?.user?.id) return null;

    // Fetch the most recent ticket irrespective of status
    return prisma.supportTicket.findFirst({
        where: {
            userId: session.user.id,
        },
        orderBy: { updatedAt: 'desc' },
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

export async function sendUserMessage(ticketId: string, content: string) {
    const session = await auth();
    if (!session?.user?.id) throw new Error('Unauthorized');

    // Just save to DB, no AI trigger
    await prisma.$transaction([
        prisma.supportMessage.create({
            data: {
                ticketId,
                content,
                sender: MessageSender.USER,
            },
        }),
        prisma.supportTicket.update({
            where: { id: ticketId },
            data: { updatedAt: new Date() }
        })
    ]);

    revalidatePath('/admin/support');
}

export async function toggleTicketStatus(ticketId: string, status: TicketStatus) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') throw new Error('Unauthorized');

    await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status },
    });
    revalidatePath('/admin/support');
}

export async function deleteMessage(messageId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') throw new Error('Unauthorized');

    // Soft delete / Tombstone
    await prisma.supportMessage.update({
        where: { id: messageId },
        data: {
            content: "🚫 This message was deleted by an admin."
        }
    });
    revalidatePath('/admin/support');
}

export async function deleteTicket(ticketId: string) {
    const session = await auth();
    if (session?.user?.role !== 'ADMIN') throw new Error('Unauthorized');

    // Manual Cascade
    await prisma.$transaction([
        prisma.supportMessage.deleteMany({
            where: { ticketId }
        }),
        prisma.supportTicket.delete({
            where: { id: ticketId },
        })
    ]);

    revalidatePath('/admin/support');
}

export async function getUserChatHistory() {
    const session = await auth();
    if (!session?.user?.id) return [];

    return prisma.supportTicket.findMany({
        where: {
            userId: session.user.id,
        },
        orderBy: { createdAt: 'asc' },
        include: {
            messages: {
                orderBy: { createdAt: 'asc' },
            },
        },
    });
}

export async function markMessagesAsRead(ticketId: string) {
    const session = await auth();
    if (!session?.user) return; // Allow if logged in

    const role = session.user.role;

    if (role === 'ADMIN') {
        // Admin reads User messages
        await prisma.supportMessage.updateMany({
            where: {
                ticketId,
                sender: MessageSender.USER,
                isRead: false
            },
            data: { isRead: true }
        });
    } else {
        // User reads Admin/AI/System messages
        await prisma.supportMessage.updateMany({
            where: {
                ticketId,
                sender: { in: [MessageSender.ADMIN, MessageSender.AI, MessageSender.SYSTEM] },
                isRead: false
            },
            data: { isRead: true }
        });
    }
    revalidatePath('/admin/support');
}

export async function getUnreadMessageCount() {
    const session = await auth();
    if (!session?.user?.id) return 0;

    return prisma.supportMessage.count({
        where: {
            ticket: { userId: session.user.id },
            sender: { in: [MessageSender.ADMIN, MessageSender.AI, MessageSender.SYSTEM] },
            isRead: false
        }
    });
}
