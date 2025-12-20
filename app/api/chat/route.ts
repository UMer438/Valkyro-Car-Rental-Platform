import { createOpenAI } from '@ai-sdk/openai';
import { streamText, tool } from 'ai';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { generateEmbedding } from '@/lib/embeddings';
import { MessageSender, TicketStatus } from '@prisma/client';

export const maxDuration = 30;

const groq = createOpenAI({
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
    try {
        const { messages, ticketId } = await req.json();
        const lastMessage = messages[messages.length - 1];

        // 1. Save User Message
        await prisma.supportMessage.create({
            data: {
                ticketId,
                content: lastMessage.content,
                sender: MessageSender.USER,
            },
        });

        // 2. RAG: Retrieve context
        const embedding = await generateEmbedding(lastMessage.content);

        // Raw SQL for vector search (assuming pgvector is enabled and index exists)
        // We need to cast the embedding to string for the query
        // Note: This relies on the KnowledgeBaseArticle table having a vector column named `embedding`
        const vectorQuery = `[${embedding.join(',')}]`;

        // Supabase pgvector search
        const articles = await prisma.$queryRaw`
      SELECT title, content, 1 - (embedding <=> ${vectorQuery}::vector) as similarity
      FROM "KnowledgeBaseArticle"
      WHERE 1 - (embedding <=> ${vectorQuery}::vector) > 0.5
      ORDER BY similarity DESC
      LIMIT 3;
    ` as any[]; // eslint-disable-line @typescript-eslint/no-explicit-any

        const context = articles.map(a => `Title: ${a.title}\nContent: ${a.content}`).join('\n\n');

        // 3. Generate Response
        const result = streamText({
            model: groq('llama-3.3-70b-versatile'), // Or 'llama3-8b-8192'
            system: `You are a helpful customer support agent for Valkyro (a luxury car rental service).
      
      CONTEXT FROM KNOWLEDGE BASE:
      ${context}
      
      RULES:
      - ONLY answer questions related to Valkyro's services, cars, or policies.
      - If the user asks about unrelated topics (politics, coding, etc.), politely refuse.
      - If you cannot find the answer in the context or if the user explicitly asks for a human, use the 'escalateToHuman' tool.
      - Be professional, concise, and courteous.
      `,
            messages,
            tools: {
                escalateToHuman: tool({
                    description: 'Escalate the conversation to a human agent',
                    parameters: z.object({
                        reason: z.string().describe('The reason for escalation'),
                    }),
                    execute: async () => {
                        await prisma.supportTicket.update({
                            where: { id: ticketId },
                            data: { status: TicketStatus.WAITING_FOR_HUMAN },
                        });
                        return 'I have notified a human agent. They will be with you shortly.';
                    },
                } as any), // eslint-disable-line @typescript-eslint/no-explicit-any
            },
            onFinish: async ({ text }) => {
                // Save AI response
                if (text) {
                    await prisma.supportMessage.create({
                        data: {
                            ticketId,
                            content: text,
                            sender: MessageSender.AI,
                        },
                    });
                }
            },
        });

        // Use standard text stream response for manual fetch compatibility
        return result.toTextStreamResponse();
    } catch (error) {
        console.error('CRITICAL CHAT ERROR:', error);

        // Fail-safe: Switch to human if AI fails
        try {
            const { ticketId } = await req.json().catch(() => ({ ticketId: null }));
            if (ticketId) {
                await prisma.supportTicket.update({
                    where: { id: ticketId },
                    data: { status: TicketStatus.WAITING_FOR_HUMAN },
                });
            }
        } catch (e) {
            console.error("Failed to update ticket status on error", e);
        }

        return new Response(JSON.stringify({ error: 'Internal Server Error', details: String(error) }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
