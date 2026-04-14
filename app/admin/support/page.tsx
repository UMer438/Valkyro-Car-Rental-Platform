'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Send, CheckCircle2, AlertCircle, Bot, User, Trash2 } from 'lucide-react';
import { sendAdminMessage, resolveTicket, toggleTicketStatus, deleteTicket, deleteMessage, markMessagesAsRead } from '@/actions/support';
import { toast } from 'sonner';

type Ticket = {
    id: string;
    user?: { name: string | null; email: string | null };
    status: 'OPEN' | 'WAITING_FOR_HUMAN' | 'RESOLVED' | 'CLOSED';
    messages: { id: string; content: string; sender: 'USER' | 'AI' | 'ADMIN' | 'SYSTEM'; createdAt: Date; isRead: boolean }[];
    updatedAt: Date;
};

export default function SupportDashboard() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
    const [reply, setReply] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let inFlight = false;
        const fetchTickets = async () => {
            if (document.hidden) return;
            if (inFlight) return;
            inFlight = true;
            try {
                const response = await fetch('/api/admin/tickets', { cache: "no-store" });
                if (!response.ok) throw new Error("Failed to fetch tickets");
                const res = (await response.json()) as Ticket[];
                res.sort((a, b) => {
                    if (a.status === 'WAITING_FOR_HUMAN' && b.status !== 'WAITING_FOR_HUMAN') return -1;
                    if (a.status !== 'WAITING_FOR_HUMAN' && b.status === 'WAITING_FOR_HUMAN') return 1;
                    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
                });
                setTickets(res);
            } catch {
                console.error("Failed to fetch tickets");
            } finally {
                setIsLoading(false);
                inFlight = false;
            }
        };

        fetchTickets();
        const interval = setInterval(fetchTickets, 15000);
        return () => clearInterval(interval);
    }, []);

    const selectedTicket = tickets.find(t => t.id === selectedTicketId);

    const handleSend = async () => {
        if (!selectedTicketId || !reply.trim()) return;
        try {
            await sendAdminMessage(selectedTicketId, reply);
            setReply('');
            toast.success('Message sent');
        } catch {
            toast.error('Failed to send');
        }
    };

    const handleResolve = async () => {
        if (!selectedTicketId) return;
        try {
            await resolveTicket(selectedTicketId);
            setTickets(prev => prev.map(t =>
                t.id === selectedTicketId ? { ...t, status: 'RESOLVED' } : t
            ));
            toast.success('Ticket resolved');
        } catch {
            toast.error('Failed to resolve');
        }
    };

    const handleToggleStatus = async (newStatus: 'OPEN' | 'WAITING_FOR_HUMAN') => {
        if (!selectedTicketId) return;
        try {
            await toggleTicketStatus(selectedTicketId, newStatus);
            setTickets(prev => prev.map(t =>
                t.id === selectedTicketId ? { ...t, status: newStatus } : t
            ));
            toast.success(newStatus === 'OPEN' ? 'AI Enabled' : 'Taken over by Human');
        } catch {
            toast.error('Failed to update status');
        }
    };

    const handleDeleteTicket = async () => {
        if (!selectedTicketId) return;
        if (!confirm('Are you sure you want to delete this ticket PERMANENTLY?')) return;
        try {
            await deleteTicket(selectedTicketId);
            setTickets(prev => prev.filter(t => t.id !== selectedTicketId));
            setSelectedTicketId(null);
            toast.success('Ticket deleted');
        } catch {
            toast.error('Failed to delete ticket');
        }
    };

    const handleDeleteMessage = async (msgId: string) => {
        if (!confirm('Delete this message?')) return;
        try {
            await deleteMessage(msgId);
            setTickets(prev => prev.map(t => {
                if (t.id === selectedTicketId) {
                    return {
                        ...t,
                        messages: t.messages.filter(m => m.id !== msgId)
                    };
                }
                return t;
            }));
            toast.success('Message deleted');
        } catch {
            toast.error('Failed to delete message');
        }
    };

    const handleSelectTicket = async (id: string) => {
        setSelectedTicketId(id);
        setTickets(prev => prev.map(t => {
            if (t.id === id) {
                return {
                    ...t,
                    messages: t.messages.map(m => m.sender === 'USER' ? { ...m, isRead: true } : m)
                };
            }
            return t;
        }));
        await markMessagesAsRead(id);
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
                                        onClick={() => handleSelectTicket(t.id)}
                                        className={`p-4 border-b cursor-pointer hover:bg-muted/50 transition-colors ${selectedTicketId === t.id ? 'bg-muted' : ''}`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className={`font-semibold ${t.messages.some(m => m.sender === 'USER' && !m.isRead) ? 'text-black dark:text-white font-bold' : ''}`}>
                                                {t.user?.name || t.user?.email || 'Guest'}
                                            </span>
                                            <div className="flex gap-1">
                                                {t.messages.filter(m => m.sender === 'USER' && !m.isRead).length > 0 && (
                                                    <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]">
                                                        {t.messages.filter(m => m.sender === 'USER' && !m.isRead).length}
                                                    </Badge>
                                                )}
                                                <Badge variant={t.status === 'WAITING_FOR_HUMAN' ? 'destructive' : 'secondary'} className="text-[10px]">
                                                    {t.status.replace(/_/g, ' ')}
                                                </Badge>
                                            </div>
                                        </div>
                                        <p className={`text-xs truncate ${t.messages.some(m => m.sender === 'USER' && !m.isRead) ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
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
                                {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                                    <>
                                        {selectedTicket.status === 'WAITING_FOR_HUMAN' ? (
                                            <Button size="sm" variant="secondary" onClick={() => handleToggleStatus('OPEN')}>
                                                <Bot className="mr-2 h-4 w-4" /> Enable AI
                                            </Button>
                                        ) : (
                                            <Button size="sm" variant="secondary" onClick={() => handleToggleStatus('WAITING_FOR_HUMAN')}>
                                                <User className="mr-2 h-4 w-4" /> Take Over
                                            </Button>
                                        )}

                                        <Button size="sm" variant="outline" onClick={handleResolve}>
                                            <CheckCircle2 className="mr-2 h-4 w-4" /> Resolve
                                        </Button>
                                    </>
                                )}
                                <Button variant="destructive" size="icon" onClick={handleDeleteTicket}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-hidden bg-muted/10 relative">
                            <ScrollArea className="h-full p-4">
                                <div className="flex flex-col gap-4">
                                    {selectedTicket.messages.map(m => (
                                        <div key={m.id} className={`group flex flex-col max-w-[80%] ${m.sender === 'ADMIN' ? 'self-end items-end' : 'self-start items-start'}`}>
                                            <div className="flex items-center gap-2">
                                                {m.sender === 'ADMIN' && (
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-100" onClick={() => handleDeleteMessage(m.id)}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}

                                                <div className={`px-4 py-2 rounded-lg text-sm ${m.sender === 'ADMIN' ? 'bg-zinc-900 text-white' :
                                                    m.sender === 'AI' ? 'bg-zinc-100 text-zinc-900 border border-zinc-200' :
                                                        'bg-white text-zinc-900 border shadow-sm'
                                                    }`}>
                                                    {m.content}
                                                </div>

                                                {m.sender !== 'ADMIN' && (
                                                    <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-100" onClick={() => handleDeleteMessage(m.id)}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                )}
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
