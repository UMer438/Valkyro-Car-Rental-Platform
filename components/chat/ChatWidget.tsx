'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, X, Send, Loader2, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createTicket, sendUserMessage, getUserChatHistory, getUnreadMessageCount, markMessagesAsRead } from '@/actions/support';
import { toast } from 'sonner';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system' | 'admin';
    content: string;
    createdAt: Date;
    ticketId: string; // Added to track partitions
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [ticketId, setTicketId] = useState<string | null>(null);
    const [ticketStatus, setTicketStatus] = useState<string>('OPEN');
    const [isWaitingForHuman, setIsWaitingForHuman] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const shouldPollRef = useRef(true);
    const messagesRef = useRef<Message[]>([]);
    const isLoadingRef = useRef(false);

    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    useEffect(() => {
        isLoadingRef.current = isLoading;
    }, [isLoading]);

    const syncFromServer = async () => {
        const ticketsRaw = (await getUserChatHistory()) as unknown;
        if (!Array.isArray(ticketsRaw) || ticketsRaw.length === 0) return;

        const flatMessages: Message[] = [];
        for (const ticketRaw of ticketsRaw) {
            if (!ticketRaw || typeof ticketRaw !== 'object') continue;
            const ticket = ticketRaw as Record<string, unknown>;
            const tId = typeof ticket.id === 'string' ? ticket.id : null;
            if (!tId) continue;

            const ticketMessagesRaw = Array.isArray(ticket.messages) ? ticket.messages : [];
            for (const messageRaw of ticketMessagesRaw) {
                if (!messageRaw || typeof messageRaw !== 'object') continue;
                const message = messageRaw as Record<string, unknown>;
                const messageId = typeof message.id === 'string' ? message.id : `msg-${tId}-${Date.now()}`;
                const sender = typeof message.sender === 'string' ? message.sender : 'USER';

                let role: Message['role'] = 'user';
                if (sender === 'AI') role = 'assistant';
                else if (sender === 'ADMIN') role = 'admin';
                else if (sender === 'SYSTEM') role = 'system';

                const content = typeof message.content === 'string' ? message.content : '';
                const createdAtRaw = message.createdAt;
                const createdAt = createdAtRaw instanceof Date
                    ? createdAtRaw
                    : (typeof createdAtRaw === 'string' || typeof createdAtRaw === 'number')
                        ? new Date(createdAtRaw)
                        : new Date();

                flatMessages.push({
                    id: messageId,
                    role,
                    content,
                    createdAt,
                    ticketId: tId
                });
            }
        }

        // Active ticket = last ticket with a string id
        for (let i = ticketsRaw.length - 1; i >= 0; i--) {
            const ticketRaw = ticketsRaw[i];
            if (!ticketRaw || typeof ticketRaw !== 'object') continue;
            const ticket = ticketRaw as Record<string, unknown>;
            if (typeof ticket.id !== 'string') continue;
            setTicketId(ticket.id);
            const status = typeof ticket.status === 'string' ? ticket.status : 'OPEN';
            setTicketStatus(status);
            setIsWaitingForHuman(status === 'WAITING_FOR_HUMAN');
            break;
        }

        setMessages(flatMessages);
    };

    // Initial load & Polling
    useEffect(() => {
        if (!isOpen) return;

        const fetchMessages = async () => {
            if (document.hidden) return;
            if (!shouldPollRef.current || isLoadingRef.current) return;
            try {
                const ticketsRaw = (await getUserChatHistory()) as unknown;
                if (Array.isArray(ticketsRaw) && ticketsRaw.length > 0) {

                    // Flatten messages
                    const flatMessages: Message[] = [];
                    for (const ticketRaw of ticketsRaw) {
                        if (!ticketRaw || typeof ticketRaw !== 'object') continue;
                        const ticket = ticketRaw as Record<string, unknown>;
                        const tId = typeof ticket.id === 'string' ? ticket.id : null;
                        if (!tId) continue;

                        const ticketMessagesRaw = Array.isArray(ticket.messages) ? ticket.messages : [];
                        for (const messageRaw of ticketMessagesRaw) {
                            if (!messageRaw || typeof messageRaw !== 'object') continue;
                            const message = messageRaw as Record<string, unknown>;
                            const messageId = typeof message.id === 'string' ? message.id : `msg-${tId}-${Date.now()}`;
                            const sender = typeof message.sender === 'string' ? message.sender : 'USER';

                            let role: Message['role'] = 'user';
                            if (sender === 'AI') role = 'assistant';
                            else if (sender === 'ADMIN') role = 'admin';
                            else if (sender === 'SYSTEM') role = 'system';

                            const content = typeof message.content === 'string' ? message.content : '';
                            const createdAtRaw = message.createdAt;
                            const createdAt = createdAtRaw instanceof Date
                                ? createdAtRaw
                                : (typeof createdAtRaw === 'string' || typeof createdAtRaw === 'number')
                                    ? new Date(createdAtRaw)
                                    : new Date();

                            flatMessages.push({
                                id: messageId,
                                role,
                                content,
                                createdAt,
                                ticketId: tId
                            });
                        }
                    }

                    // Set active ticket state based on LAST ticket
                    for (let i = ticketsRaw.length - 1; i >= 0; i--) {
                        const ticketRaw = ticketsRaw[i];
                        if (!ticketRaw || typeof ticketRaw !== 'object') continue;
                        const ticket = ticketRaw as Record<string, unknown>;
                        if (typeof ticket.id !== 'string') continue;
                        setTicketId(ticket.id);
                        const status = typeof ticket.status === 'string' ? ticket.status : 'OPEN';
                        setTicketStatus(status);
                        setIsWaitingForHuman(status === 'WAITING_FOR_HUMAN');
                        if (isOpen) {
                            await markMessagesAsRead(ticket.id);
                        }
                        break;
                    }

                    // Strict Update Check
                    const prevMessages = messagesRef.current;
                    if (flatMessages.length !== prevMessages.length || flatMessages[flatMessages.length - 1]?.id !== prevMessages[prevMessages.length - 1]?.id) {
                        setMessages(flatMessages);
                    }
                }

                // Fetch unread count for badge
                const count = await getUnreadMessageCount();
                setUnreadCount(count);

            } catch (error) {
                console.error("Polling error", error);
            }
        };

        fetchMessages();
        const intervalId = setInterval(fetchMessages, 10000);
        return () => clearInterval(intervalId);
    }, [isOpen]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!input.trim() || isLoading) return;

        const currentInput = input;
        setInput('');
        setIsLoading(true);
        shouldPollRef.current = false; // Pause polling

        try {
            // 1. Ensure Ticket Exists OR Create New if last one is closed
            let currentTicketId = ticketId;

            // If current ticket is RESOLVED/CLOSED, create new one
            if (!currentTicketId || ticketStatus === 'RESOLVED' || ticketStatus === 'CLOSED') {
                const ticket = await createTicket();
                currentTicketId = ticket.id;
                setTicketId(ticket.id);
                setTicketStatus('OPEN'); // Reset status logic locally

                // Optimistic: Append to full list
                setMessages(prev => [...prev, {
                    id: 'temp-' + Date.now(),
                    role: 'user',
                    content: currentInput,
                    createdAt: new Date(),
                    ticketId: ticket.id
                }]);
            } else {
                setMessages(prev => [...prev, {
                    id: 'temp-' + Date.now(),
                    role: 'user',
                    content: currentInput,
                    createdAt: new Date(),
                    ticketId: currentTicketId!
                }]);
            }

            // CHECK: If Waiting for Human, DO NOT call AI
            if (isWaitingForHuman || ticketStatus === 'WAITING_FOR_HUMAN') {
                await sendUserMessage(currentTicketId, currentInput);
                // No AI response expected
            } else {
                // 2. Call AI API (Blocking)
                const currentTicketMessages = messagesRef.current.filter(m => m.ticketId === currentTicketId);
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ticketId: currentTicketId,
                        messages: currentTicketMessages.concat([{
                            id: 'current',
                            role: 'user',
                            content: currentInput,
                            createdAt: new Date(),
                            ticketId: currentTicketId!
                        }])
                    })
                });

                if (!response.ok) throw new Error('Failed to send');

                // 3. Handle JSON Response
                const data = await response.json();

                // Add AI response to local state
                setMessages(prev => [...prev, {
                    id: 'ai-' + Date.now(),
                    role: 'assistant',
                    content: data.content,
                    createdAt: new Date(),
                    ticketId: currentTicketId!
                }]);
            }

            // Replace temp optimistic messages with canonical DB messages
            await syncFromServer();

        } catch (err) {
            console.error(err);
            toast.error("Failed to send message.");
        } finally {
            setIsLoading(false);
            // Resume polling
            setTimeout(() => { shouldPollRef.current = true; }, 1000);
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
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white transition-opacity">
                        {unreadCount}
                    </span>
                )}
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
                                {messages.map((m, index) => {
                                    const prev = messages[index - 1];
                                    const isNewTicket = prev && prev.ticketId !== m.ticketId;
                                    const isNewDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();

                                    return (
                                        <div key={m.id} className="flex flex-col gap-2">
                                            {isNewDay && (
                                                <div className="flex justify-center my-4">
                                                    <span className="text-[10px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-2 py-1 rounded-full uppercase tracking-wider">
                                                        {new Date(m.createdAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                                                    </span>
                                                </div>
                                            )}

                                            {isNewTicket && (
                                                <div className="flex items-center gap-4 my-4 opacity-50">
                                                    <div className="h-[1px] bg-zinc-300 flex-1" />
                                                    <span className="text-xs text-zinc-400 font-mono">NEW TICKET</span>
                                                    <div className="h-[1px] bg-zinc-300 flex-1" />
                                                </div>
                                            )}

                                            <div
                                                className={cn(
                                                    "flex w-fit max-w-[80%] flex-col gap-2 rounded-lg px-3 py-2 text-sm shadow-sm break-words",
                                                    m.role === 'user' ? "ml-auto bg-blue-600 text-white" : "",
                                                    m.role === 'admin' ? "bg-zinc-900 text-white" : "",
                                                    m.role === 'assistant' ? "bg-gray-100 text-gray-900 border" : "",
                                                    m.content.startsWith('🚫') ? "opacity-50 italic cursor-not-allowed" : ""
                                                )}
                                            >
                                                {m.content}
                                                <span className={cn("text-[9px] mt-1 block text-right", m.role === 'user' || m.role === 'admin' ? "text-white/70" : "text-zinc-400")}>
                                                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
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
                                {(ticketStatus === 'RESOLVED' || ticketStatus === 'CLOSED') && (
                                    <div className="w-full text-center text-xs text-muted-foreground bg-green-500/10 p-2 rounded border border-green-500/20 my-2">
                                        This conversation is marked as resolved. Typing a new message will start a new ticket.
                                    </div>
                                )}
                            </div>
                            <div ref={messagesEndRef} />
                        </ScrollArea>
                    </CardContent>

                    <CardFooter className="p-3 bg-gray-50 dark:bg-zinc-900 border-t">
                        <form onSubmit={onSubmit} className="flex w-full items-center space-x-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={isWaitingForHuman ? "Type a message for the agent..." : "Type your message..."}
                                className="flex-1 bg-zinc-100 !text-zinc-900 border-zinc-200 focus-visible:ring-accent placeholder:text-zinc-500"
                            // disabled={isWaitingForHuman} <-- Removed disabled prop to allow retry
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
