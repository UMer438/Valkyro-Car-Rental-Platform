import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { checkAdminAccess } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Valkyro Admin",
    description: "Admin Dashboard for Valkyro Fleet Management",
};

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const isAdmin = await checkAdminAccess();

    if (!isAdmin) {
        redirect("/login");
    }

    return (
        <div className={`flex min-h-screen bg-slate-50 ${inter.className}`}>
            <AdminSidebar />
            <main className="flex-1 p-8 overflow-y-auto max-h-screen">
                {children}
            </main>
            <Toaster position="top-right" richColors />
        </div>
    );
}
