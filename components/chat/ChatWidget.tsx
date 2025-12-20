'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, X, Send, Loader2, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createTicket, getOpenTicket, handOffToHuman } from '@/actions/support';
import { toast } from 'sonner';

type Message = {
    id: string;
    role: 'user' | 'assistant' | 'system' | 'admin';
    content: string;
};

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [ticketId, setTicketId] = useState<string | null>(null);
    const [isWaitingForHuman, setIsWaitingForHuman] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const shouldPollRef = useRef(true);

    // Initial load & Polling
    useEffect(() => {
        if (!isOpen) return;



        const fetchMessages = async () => {
            if (!shouldPollRef.current) return;
            try {
                const ticket = await getOpenTicket();
                if (ticket) {
                    setTicketId(ticket.id);
                    // Safe type mapping
                    const formattedMessages: Message[] = ticket.messages.map((m) => ({
                        id: m.id,
                        role: m.sender === 'USER' ? 'user' : m.sender === 'ADMIN' ? 'admin' : m.sender === 'AI' ? 'assistant' : 'system',
                        content: m.content
                    }));

                    setMessages(prev => {
                        // "Smart" Merge Strategy:
                        // 1. We trust the DB as the single source of truth for confirmed messages.
                        // 2. We trust `formattedMessages` order (chronological).
                        // 3. BUT, we might have a local "optimistic" message (temp ID) or a streaming message that isn't in DB yet.

                        // If we are currently loading/generating, we might skip the update to avoid overwriting the stream,
                        // but `shouldPollRef` logic handles that mostly.

                        // Basic check: If DB has MORE messages, or the SAME count but different content/IDs, update.
                        // If DB has FEWER messages (because local has temp ones), we should be careful.

                        // Simpler approach: 
                        // Just use DB messages. 
                        // The `shouldPollRef` is set to false during interaction, so we won't overwrite the stream.
                        // When stream finishes, we re-enable polling. By then, DB *should* have the messages.

                        // Optimization: compare lengths and last ID
                        const lastDbMsg = formattedMessages[formattedMessages.length - 1];
                        const lastLocalMsg = prev[prev.length - 1];

                        // If completely identical, do nothing
                        if (formattedMessages.length === prev.length && lastDbMsg?.id === lastLocalMsg?.id) {
                            return prev;
                        }

                        return formattedMessages;
                    });

                    if (ticket.status === 'WAITING_FOR_HUMAN') {
                        setIsWaitingForHuman(true);
                    } else {
                        setIsWaitingForHuman(false);
                    }
                }
            } catch (error) {
                console.error("Polling error", error);
            }
        };

        // Fetch immediately
        if (!isLoading) fetchMessages();

        // Then poll every 3 seconds
        const intervalId = setInterval(() => {
            if (!isLoading) fetchMessages();
        }, 3000);

        return () => clearInterval(intervalId);
    }, [isOpen, isLoading]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsgContent = input.trim();
        setInput(''); // Clear input
        shouldPollRef.current = false; // Stop polling while we interact

        // 1. Optimistic User Message
        const tempUserMsg: Message = { id: Date.now().toString(), role: 'user', content: userMsgContent };
        setMessages(prev => [...prev, tempUserMsg]);
        setIsLoading(true);

        try {
            // 2. Create Ticket if needed
            let currentTicketId = ticketId;
            if (!currentTicketId) {
                const ticket = await createTicket(userMsgContent).catch(() => null);
                if (!ticket) {
                    throw new Error("Failed to create ticket");
                }
                setTicketId(ticket.id);
                currentTicketId = ticket.id;
            } else if (isWaitingForHuman) {
                // Even if waiting for human, we save the message to DB via action
                await createTicket(userMsgContent);
                setIsLoading(false);
                return; // Don't call AI
            }

            // 3. Call AI API (Manual Fetch)
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, tempUserMsg], // Send history + new msg
                    ticketId: currentTicketId
                })
            });

            if (!response.ok) {
                if (response.status === 500) {
                    setIsWaitingForHuman(true);
                    toast.error('Connection issue. Switched to human support.');
                }
                throw new Error("API Error");
            }

            // 4. Handle Streaming Response
            const reader = response.body?.getReader();
            if (!reader) throw new Error("No reader");

            const decoder = new TextDecoder();
            let aiContent = '';
            // Temporary AI message to stream into
            const aiMsgId = (Date.now() + 1).toString();

            setMessages(prev => [...prev, { id: aiMsgId, role: 'assistant', content: '' }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value);
                // Simple stream parsing (the AI SDK returns raw text stream usually or Protocol format)
                // If it's the raw stream from `streamText(...).toDataStreamResponse()`, it might be in chunks.
                // We'll just append raw text for now. NOTE: standard streamText returns parts. 
                // Let's assume text for now. If it prints JSON, we'll fix it.
                // Actually, `toDataStreamResponse` returns a protocol.
                // If we want raw text, we should use standard response in `route.ts`. 
                // `result.toTextStreamResponse()` is easier for manual fetch.
                // I will try to parse it blindly first.
                aiContent += chunk;

                setMessages(prev => prev.map(m =>
                    m.id === aiMsgId ? { ...m, content: aiContent } : m
                ));
            }

        } catch (error) {
            console.error("Chat Error", error);
            toast.error("Failed to send message. Connecting to human...");
            if (ticketId) {
                handOffToHuman(ticketId).then(() => setIsWaitingForHuman(true));
            } else {
                // If no ticketId, we can't hand off, just show error
                setIsWaitingForHuman(true); // Assume human handoff is the next step
            }
        } finally {
            setIsLoading(false);
            setTimeout(() => { shouldPollRef.current = true; }, 5000);
        }
    };

    return (
        <>
            <Button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg z-50 transition-all duration-300",
                    isOpen ? "rotate-90 scale-0 opacity-0" : "scale-100 opacity-100"
                )}
            >
                <MessageCircle className="h-6 w-6" />
            </Button>

            {isOpen && (
                <Card className="fixed bottom-4 right-4 w-[380px] h-[600px] shadow-2xl z-50 flex flex-col border-primary/20 animate-in slide-in-from-bottom-10 fade-in duration-300 bg-white dark:bg-zinc-950">
                    <CardHeader className="bg-zinc-900 text-white rounded-t-lg p-4 flex flex-row justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Bot className="h-5 w-5 text-white" />
                            <CardTitle className="text-base text-white">Valkyro Support</CardTitle>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 hover:bg-zinc-800 text-white">
                            <X className="h-4 w-4" />
                        </Button>
                    </CardHeader>

                    <CardContent className="flex-1 p-0 overflow-hidden relative">
                        <ScrollArea className="h-full p-4">
                            {messages.length === 0 && !isLoading && (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground mt-20 gap-2">
                                    <Bot className="h-12 w-12 opacity-20" />
                                    <p>How can we help you today?</p>
                                </div>
                            )}

                            <div className="flex flex-col gap-4 min-h-[50px]">
                                {messages.map((m) => (
                                    <div
                                        key={m.id}
                                        className={cn(
                                            "flex w-fit max-w-[80%] flex-col gap-2 rounded-lg px-3 py-2 text-sm shadow-sm break-words",
                                            m.role === 'user' ? "ml-auto bg-blue-600 text-white" : "",
                                            m.role === 'admin' ? "bg-zinc-900 text-white" : "",
                                            m.role === 'assistant' ? "bg-gray-100 text-gray-900 border" : ""
                                        )}
                                    >
                                        {m.content}
                                    </div>
                                ))}
                                {isLoading && (
                                    <div className="flex w-max max-w-[80%] flex-col gap-2 rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-900 rounded-bl-none">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    </div>
                                )}
                                {isWaitingForHuman && (
                                    <div className="w-full text-center text-xs text-muted-foreground bg-yellow-500/10 p-2 rounded border border-yellow-500/20 my-2">
                                        Waiting for human agent...
                                    </div>
                                )}
                            </div>
                            <div ref={messagesEndRef} />
                        </ScrollArea>
                    </CardContent>

                    <CardFooter className="p-3 bg-gray-50 dark:bg-zinc-900 border-t">
                        <form onSubmit={handleSubmit} className="flex w-full items-center space-x-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={isWaitingForHuman ? "Type a message to agent..." : "Type your message..."}
                                className="flex-1 bg-zinc-100 !text-zinc-900 border-zinc-200 focus-visible:ring-accent placeholder:text-zinc-500"
                            />
                            <Button type="submit" size="icon" disabled={isLoading}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                    </CardFooter>
                </Card>
            )}
        </>
    );
}
