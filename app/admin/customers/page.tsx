import { auth } from "@/auth";
import { CustomerTable } from "@/components/admin/customers/CustomerTable";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { unstable_cache } from "next/cache";
import type { CustomerRow } from "@/types/customer";

export const dynamic = "force-dynamic";

const getCustomers = unstable_cache(
    async () =>
        prisma.user.findMany({
            where: { role: "CUSTOMER" },
            select: {
                id: true,
                serialNumber: true,
                name: true,
                email: true,
                image: true,
                phone: true,
                username: true,
                verificationStatus: true,
                isBlocked: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { createdAt: "desc" },
        }),
    ["admin-customers"],
    { revalidate: 30, tags: ["customers"] }
);

export default async function AdminCustomersPage() {
    const session = await auth();
    if (session?.user?.role !== "ADMIN") return redirect("/");

    const customers = (await getCustomers()) as CustomerRow[];


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Customers</h1>
                    <p className="text-slate-500">View registered users and manage access.</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden p-1 text-slate-900">
                <CustomerTable data={customers} />
            </div>
        </div>
    )
}
