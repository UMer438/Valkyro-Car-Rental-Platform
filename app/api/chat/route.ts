import { prisma } from '@/lib/prisma';
import { generateEmbedding } from '@/lib/embeddings';
import { TicketStatus, MessageSender } from '@prisma/client';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev) console.log('Chat API called (handoff logic enabled)');
    try {
        const body = (await req.json()) as unknown;
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }

        const { messages, ticketId } = body as { messages?: unknown; ticketId?: unknown };
        if (!Array.isArray(messages) || typeof ticketId !== 'string' || ticketId.trim() === '') {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        const lastMessage = messages[messages.length - 1] as { content?: unknown } | undefined;
        if (!lastMessage) {
            return NextResponse.json({ error: 'No messages provided' }, { status: 400 });
        }

        // Ensure String Content
        let lastMessageContent = "";
        if (typeof lastMessage.content === 'string') {
            lastMessageContent = lastMessage.content;
        } else {
            lastMessageContent = JSON.stringify(lastMessage.content);
        }

        // 1. Save User Message & Update Ticket
        try {
            await prisma.$transaction([
                prisma.supportMessage.create({
                    data: {
                        ticketId,
                        content: lastMessageContent,
                        sender: MessageSender.USER,
                    },
                }),
                prisma.supportTicket.update({
                    where: { id: ticketId },
                    data: { updatedAt: new Date() }
                })
            ]);
        } catch (dbError) {
            console.error("DB Save Failed", dbError);
        }

        let context = "";
        try {
            // 2. RAG
            const embedding = await generateEmbedding(lastMessageContent);

            const articles = await prisma.$queryRaw`
                SELECT id, title, content,
                1 - (embedding <=> ${embedding}::vector) as similarity
                FROM "KnowledgeBaseArticle"
                WHERE 1 - (embedding <=> ${embedding}::vector) > 0.3
                ORDER BY similarity DESC
                LIMIT 3;
            ` as {id: string, title: string, content: string, similarity: number}[];
            context = articles.map(a => `${a.title}:\n${a.content}`).join('\n\n');
        } catch (ragError) {
            console.error("RAG Failed", ragError);
        }

        // 3. Build Raw History
        const history = messages.slice(0, -1).map((raw) => {
            const m = (raw && typeof raw === "object") ? (raw as Record<string, unknown>) : {};
            let role = 'user';
            const rawRole = m.role;
            if (rawRole === 'assistant' || rawRole === 'AI') role = 'assistant';
            if (rawRole === 'admin' || rawRole === 'system') role = 'assistant';

            let contentStr = "";
            const rawContent = m.content;
            if (typeof rawContent === 'string') {
                contentStr = rawContent;
            } else if (Array.isArray(rawContent)) {
                contentStr = rawContent.map((c) => {
                    const obj = (c && typeof c === "object") ? (c as Record<string, unknown>) : {};
                    const text = obj.text;
                    return typeof text === "string" ? text : JSON.stringify(c);
                }).join(' ');
            } else {
                contentStr = JSON.stringify(rawContent);
            }

            return { role, content: contentStr };
        });

        // Add System Message with ESCALATION INSTRUCTION
        const systemMessage = {
            role: "system",
            content: `You are a helpful support agent for Valkyro (Luxury Car/SUV Rentals).
            Use the provided context to answer. 
            
            CRITICAL INSTRUCTIONS:
            1. If the user explicitly asks for a human agent, support, or is very angry/frustrated, output ONLY this text: "[[ESCALATE]]"
            2. If you cannot answer based on context and it seems complex, output ONLY: "[[ESCALATE]]"
            3. Otherwise, answer concisely and professionally.
            
            IMPORTANT: Do not output markdown. Just plain text.`
        };

        const finalMessages = [
            systemMessage,
            ...history,
            {
                role: "user",
                content: `CONTEXT FROM KNOWLEDGE BASE: \n${context}\n\nUSER QUERY: ${lastMessageContent}`
            }
        ];

        // 4. Raw Fetch to Groq
        try {
            const groqApiKey = process.env.GROQ_API_KEY;
            if (!groqApiKey) {
                throw new Error('Missing GROQ_API_KEY');
            }

            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${groqApiKey}`
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: finalMessages,
                    temperature: 0.7,
                    max_tokens: 1024,
                    stream: false
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            let aiContent = data.choices[0].message.content;

            // 5. CHECK FOR ESCALATION OR EMPTY TOKEN
            if (aiContent.includes('[[ESCALATE]]') || aiContent.trim() === '') {
                if (isDev) console.log('Escalation triggered by AI.');

                // Mark ticket as Waiting for Human
                await prisma.supportTicket.update({
                    where: { id: ticketId },
                    data: { status: TicketStatus.WAITING_FOR_HUMAN }
                });

                aiContent = "I am connecting you to a human agent who can better assist you. Please wait a moment.";
            }

            // 6. Save AI Response
            await prisma.supportMessage.create({
                data: {
                    ticketId,
                    content: aiContent,
                    sender: MessageSender.AI,
                },
            });

            return NextResponse.json({ role: 'assistant', content: aiContent });

        } catch (llmError) {
            console.error("LLM Failed", llmError);

            // FALLBACK: On Error, Escalation
            try {
                await prisma.supportTicket.update({
                    where: { id: ticketId },
                    data: { status: TicketStatus.WAITING_FOR_HUMAN }
                });
            } catch (e) {
                console.error("Failed to update ticket status on error", e);
            }

            return NextResponse.json({
                role: 'assistant',
                content: "I'm having trouble retrieving the information. I have notified a human agent to assist you."
            });
        }

    } catch (error) {
        console.error('CRITICAL CHAT ERROR:', error);
        // Return JSON to client
        return NextResponse.json({ role: 'assistant', content: "System error. A human agent has been notified." });
    }
}
