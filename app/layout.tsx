import type { Metadata } from "next";
import "./main.css";
import "@uploadthing/react/styles.css";
import { Toaster } from "sonner";

import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import { BookingNotificationListener } from "@/components/layout/BookingNotificationListener";
import ChatWidget from "@/components/chat/ChatWidget";

export const metadata: Metadata = {
  title: "Valkyro",
  description: "Premium Car Rental Service",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <BookingNotificationListener />
        {children}
        <ChatWidget />
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
