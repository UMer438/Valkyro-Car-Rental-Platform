'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, CheckCircle2, AlertCircle } from 'lucide-react';

// We need actions to fetch tickets. 
// Let's create a server component wrapper or use fetch. 
// For simplicity in this step, I'll use a polling approach with Server Actions 
// but passed as props or imported if 'use server' actions.
// Ideally this should be a client component that fetches data.
// Let's assume we add a "getAllTickets" action.

import { sendAdminMessage, resolveTicket } from '@/actions/support';
import { toast } from 'sonner';

// Mock type derived from Prisma
type Ticket = {
    id: string;
    user?: { name: string | null; email: string | null };
    status: 'OPEN' | 'WAITING_FOR_HUMAN' | 'RESOLVED' | 'CLOSED';
    messages: { id: string; content: string; sender: 'USER' | 'AI' | 'ADMIN' | 'SYSTEM'; createdAt: Date }[];
    updatedAt: Date;
};

// We need an action to fetch all tickets, let's add it to actions/support.ts first or mock it.
// I will update actions/support.ts locally in memory before this file? No, I must write it.
// I'll assume `getTickets` exists or I'll add it in next turn. 
// Actually, I can use a server component for the Page and Client component for the Interface.

export default function SupportDashboard() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
    const [reply, setReply] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Poll for tickets
    useEffect(() => {
        // Basic polling
        const fetchTickets = async () => {
            // In real app, use SWR or React Query
            try {
                const res = await fetch('/api/admin/tickets').then(r => r.json());
                setTickets(res);
            } catch {
                console.error("Failed to fetch tickets");
            } finally {
                setIsLoading(false);
            }
        };

        fetchTickets();
        const interval = setInterval(fetchTickets, 5000);
        return () => clearInterval(interval);
    }, []);

    const selectedTicket = tickets.find(t => t.id === selectedTicketId);

    const handleSend = async () => {
        if (!selectedTicketId || !reply.trim()) return;
        try {
            await sendAdminMessage(selectedTicketId, reply);
            setReply('');
            toast.success('Message sent');
            // Optimistic update? Polling will catch it.
        } catch {
            toast.error('Failed to send');
        }
    };

    const handleResolve = async () => {
        if (!selectedTicketId) return;
        try {
            await resolveTicket(selectedTicketId);
            toast.success('Ticket resolved');
        } catch {
            toast.error('Failed to resolve');
        }
    };

    return (
        <div className="flex h-[calc(100vh-100px)] gap-4 p-4">
            {/* Ticket List */}
            <Card className="w-1/3 flex flex-col">
                <CardHeader>
                    <CardTitle>Active Tickets</CardTitle>
                    <CardDescription>Real-time support requests</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 p-0 overflow-hidden">
                    <ScrollArea className="h-full">
                        {isLoading ? (
                            <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
                        ) : tickets.length === 0 ? (
                            <div className="text-center text-muted-foreground p-4">No active tickets</div>
                        ) : (
                            <div className="flex flex-col">
                                {tickets.map(t => (
                                    <div
                                        key={t.id}
                                        onClick={() => setSelectedTicketId(t.id)}
                                        className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${selectedTicketId === t.id ? 'bg-muted' : ''}`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-semibold">{t.user?.name || t.user?.email || 'Guest'}</span>
                                            <Badge variant={t.status === 'WAITING_FOR_HUMAN' ? 'destructive' : 'secondary'} className="text-[10px]">
                                                {t.status.replace(/_/g, ' ')}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {t.messages[t.messages.length - 1]?.content || 'No messages'}
                                        </p>
                                        <span className="text-[10px] text-muted-foreground/60 mt-2 block">
                                            {new Date(t.updatedAt).toLocaleTimeString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>

            {/* Chat Area */}
            <Card className="flex-1 flex flex-col">
                {selectedTicket ? (
                    <>
                        <CardHeader className="border-b py-3 flex flex-row justify-between items-center">
                            <div>
                                <CardTitle className="text-lg">{selectedTicket.user?.name || 'Guest'}</CardTitle>
                                <CardDescription className="text-xs">{selectedTicket.user?.email}</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                <Button size="sm" variant="outline" onClick={handleResolve}>
                                    <CheckCircle2 className="mr-2 h-4 w-4" /> Resolve
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-hidden bg-muted/10 relative">
                            <ScrollArea className="h-full p-4">
                                <div className="flex flex-col gap-4">
                                    {selectedTicket.messages.map(m => (
                                        <div key={m.id} className={`flex flex-col max-w-[80%] ${m.sender === 'ADMIN' ? 'self-end items-end' : 'self-start items-start'}`}>
                                            <div className={`px-4 py-2 rounded-lg text-sm ${m.sender === 'ADMIN' ? 'bg-zinc-900 text-white' :
                                                m.sender === 'AI' ? 'bg-zinc-100 text-zinc-900 border border-zinc-200' :
                                                    'bg-white text-zinc-900 border shadow-sm'
                                                }`}>
                                                {m.content}
                                            </div>
                                            <span className="text-[10px] text-muted-foreground mt-1 px-1">
                                                {m.sender} • {new Date(m.createdAt).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                        <div className="p-4 border-t bg-background">
                            <div className="flex gap-2">
                                <Textarea
                                    value={reply}
                                    onChange={(e) => setReply(e.target.value)}
                                    placeholder="Type your reply..."
                                    className="min-h-[60px]"
                                />
                                <Button className="h-auto" onClick={handleSend}>
                                    <Send className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <AlertCircle className="h-12 w-12 opacity-20 mb-2" />
                        <p>Select a ticket to view conversation</p>
                    </div>
                )}
            </Card>
        </div>
    );
}
