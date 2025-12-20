"use client";

import { useEffect, useState } from "react";
import { getLatestBookingUpdates } from "@/actions/customer";
import { toast } from "sonner";
import { CheckCircle2, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";

// Better Sound URL (Short Notification Tone)
const SOUND_URL = "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3";

export function BookingNotificationListener() {
    const router = useRouter();
    // Start checking from "now" to avoid re-notifying old stuff on page load
    // Use effect to set initial time to avoid hydration mismatch
    const [lastChecked, setLastChecked] = useState(0);

    useEffect(() => {
        // Delay to avoid synchronous state update warning during hydration
        const timer = setTimeout(() => setLastChecked(Date.now()), 0);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        // Poll every 5 seconds
        const interval = setInterval(async () => {
            const now = Date.now();
            try {
                const { updates } = await getLatestBookingUpdates(lastChecked);

                if (updates && updates.length > 0) {
                    updates.forEach(booking => {
                        // Play sound
                        try {
                            const audio = new Audio(SOUND_URL);
                            audio.volume = 0.5;
                            audio.play().catch(e => console.log("Audio play failed (interaction required first):", e));
                        } catch (e) {
                            console.error("Audio error", e);
                        }

                        // Show Toast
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

                    // Update checkpoint only if we successfully processed
                    setLastChecked(now);
                } else {
                    // Update checkpoint even if empty, to ensure we don't look too far back next time
                    // Actually, safest to keep moving the window forward
                    setLastChecked(now);
                }

            } catch (error) {
                console.error("Notification Polling Error", error);
            }
        }, 15000);

        return () => clearInterval(interval);
    }, [lastChecked, router]);

    return null; // Headless component
}
