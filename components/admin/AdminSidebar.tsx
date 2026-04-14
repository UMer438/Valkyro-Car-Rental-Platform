"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import {
    LayoutDashboard,
    Car,
    Calendar,
    Users,
    Settings,
    LogOut,
    BarChart3,
    MessageSquare,
} from "lucide-react";

const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Fleet", href: "/admin/fleet", icon: Car },
    { label: "Bookings", href: "/admin/bookings", icon: Calendar },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Support", href: "/admin/support", icon: MessageSquare },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const [unresolvedCount, setUnresolvedCount] = useState(0);
    const inFlightRef = useRef(false);

    useEffect(() => {
        const fetchCount = async () => {
            if (document.hidden) return;
            if (inFlightRef.current) return;
            inFlightRef.current = true;
            try {
                const res = await fetch("/api/admin/unresolved-ticket-count", {
                    cache: "no-store",
                });
                if (!res.ok) return;
                const data = (await res.json()) as { count?: unknown };
                setUnresolvedCount(Number(data.count) || 0);
            } catch (error) {
                console.error("Sidebar poll error", error);
            } finally {
                inFlightRef.current = false;
            }
        };
        fetchCount();
        const interval = setInterval(fetchCount, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col h-screen sticky top-0">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-xl font-bold text-white tracking-tight">Valkyro <span className="text-emerald-500 text-sm font-normal">Admin</span></h1>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
                                isActive
                                    ? "bg-slate-800 text-white"
                                    : "hover:bg-slate-800/50 hover:text-white"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5", isActive ? "text-emerald-500" : "text-slate-500 group-hover:text-emerald-500/80")} />
                            <span className="flex-1">{item.label}</span>
                            {item.label === "Support" && unresolvedCount > 0 && (
                                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                    {unresolvedCount}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
