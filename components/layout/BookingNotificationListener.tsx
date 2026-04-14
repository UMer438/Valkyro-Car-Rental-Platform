"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { CheckCircle2, XCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

const SOUND_URL = "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3";

type BookingUpdate = {
    id: string;
    status: string;
    bookingNumber: number | null;
    car: {
        make: string;
        model: string;
    };
};

function isBookingUpdate(value: unknown): value is BookingUpdate {
    if (!value || typeof value !== "object") return false;
    const v = value as Record<string, unknown>;
    if (typeof v.id !== "string") return false;
    if (typeof v.status !== "string") return false;

    const car = v.car;
    if (!car || typeof car !== "object") return false;
    const c = car as Record<string, unknown>;
    if (typeof c.make !== "string") return false;
    if (typeof c.model !== "string") return false;

    return true;
}

export function BookingNotificationListener() {
    const router = useRouter();
    const pathname = usePathname();
    const lastCheckedRef = useRef<number>(Date.now());
    const inFlightRef = useRef(false);

    useEffect(() => {
        lastCheckedRef.current = Date.now();
    }, []);

    useEffect(() => {
        if (pathname.startsWith("/admin")) return;

        const interval = setInterval(async () => {
            if (document.hidden) return;
            if (inFlightRef.current) return;
            inFlightRef.current = true;

            const now = Date.now();
            try {
                const res = await fetch(
                    `/api/bookings/updates?since=${encodeURIComponent(lastCheckedRef.current)}`,
                    { cache: "no-store" }
                );
                if (!res.ok) return;
                const json: unknown = await res.json();
                const updatesRaw =
                    json && typeof json === "object"
                        ? (json as Record<string, unknown>).updates
                        : undefined;
                const updates = Array.isArray(updatesRaw)
                    ? updatesRaw.filter(isBookingUpdate)
                    : [];

                if (updates && updates.length > 0) {
                    updates.forEach(booking => {
                        try {
                            const audio = new Audio(SOUND_URL);
                            audio.volume = 0.5;
                            audio.play().catch(() => {});
                        } catch (e) {
                            console.error("Audio error", e);
                        }

                        const CarName = `${booking.car.make} ${booking.car.model}`;

                        if (booking.status === "CONFIRMED") {
                            toast.success(`Booking Approved!`, {
                                description: `Your booking for ${CarName} (#${booking.bookingNumber}) has been approved.`,
                                icon: <CheckCircle2 className="w-5 h-5 text-green-500" />,
                                duration: 8000,
                                action: {
                                    label: "View",
                                    onClick: () => router.push("/bookings")
                                }
                            });
                        } else if (booking.status === "REJECTED") {
                            toast.error(`Booking Rejected`, {
                                description: `Your booking for ${CarName} (#${booking.bookingNumber}) was rejected.`,
                                icon: <XCircle className="w-5 h-5 text-red-500" />,
                                duration: 8000,
                                action: {
                                    label: "Details",
                                    onClick: () => router.push("/bookings")
                                }
                            });
                        }
                    });
                }

                lastCheckedRef.current = now;
            } catch (error) {
                console.error("Notification Polling Error", error);
            } finally {
                inFlightRef.current = false;
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [pathname, router]);

    return null; // Headless component
}
