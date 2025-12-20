"use client"

import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Ban, CheckCircle } from "lucide-react"
import { useState } from "react"
import { User } from "@prisma/client"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable } from "@/components/ui/data-table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CustomerDetailDialog } from "./CustomerDetailDialog"
import { blockUser, unblockUser } from "@/actions/admin"
import { toast } from "sonner"

export const columns: ColumnDef<User>[] = [
    {
        accessorKey: "serialNumber",
        header: "ID",
        cell: ({ row }) => {
            const serial = (row.original as { serialNumber?: string | number }).serialNumber;
            return <span className="font-mono text-xs text-slate-500">#{serial ?? "?"}</span>
        }
    },
    {
        accessorKey: "name",
        header: "Customer",
        cell: ({ row }) => {
            return <div className="flex items-center gap-3">
                <Avatar>
                    <AvatarImage src={row.original.image || ""} />
                    <AvatarFallback>{(row.original.name || "U").charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                    <div className="font-medium text-slate-900">{row.original.name || "Unnamed"}</div>
                    <div className="text-xs text-slate-500">{row.original.email}</div>
                </div>
            </div>
        }
    },
    {
        accessorKey: "phone",
        header: "Phone",
        cell: ({ row }) => <span className="text-sm">{row.original.phone || "N/A"}</span>
    },
    {
        accessorKey: "verificationStatus",
        header: "Identity",
        cell: ({ row }) => {
            const isVerified = row.original.verificationStatus === "VERIFIED";
            const isPending = row.original.verificationStatus === "PENDING";
            return (
                <span className={`inline-flex items-center text-xs font-medium px-2 py-1 rounded-full ${isVerified ? "bg-green-100 text-green-700" :
                    isPending ? "bg-yellow-100 text-yellow-700" : "bg-slate-100 text-slate-600"
                    }`}>
                    {isVerified ? "Verified" : isPending ? "Pending Review" : row.original.verificationStatus}
                </span>
            )
        }
    },
    {
        accessorKey: "isBlocked",
        header: "Access",
        cell: ({ row }) => {
            const isBlocked = row.original.isBlocked;
            return (
                <span className={`inline-flex items-center text-xs font-bold ${isBlocked ? "text-red-600" : "text-green-600"
                    }`}>
                    {isBlocked ? "BLOCKED" : "Active"}
                </span>
            )
        }
    },
    {
        accessorKey: "createdAt",
        header: "Joined",
        cell: ({ row }) => <span className="text-xs text-slate-500">{format(new Date(row.original.createdAt), "MMM d, yyyy")}</span>
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const customer = row.original
            const isBlocked = customer.isBlocked;

            const toggleBlock = async (e: React.MouseEvent) => {
                e.stopPropagation();
                try {
                    if (isBlocked) {
                        await unblockUser(customer.id);
                        toast.success("User unblocked");
                    } else {
                        await blockUser(customer.id);
                        toast.success("User blocked");
                    }
                } catch {
                    toast.error("Failed to update status")
                }
            }

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(customer.id) }}>
                            Copy ID
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={toggleBlock} className={isBlocked ? "text-green-600" : "text-red-600"}>
                            {isBlocked ? (
                                <><CheckCircle className="w-4 h-4 mr-2" /> Unblock User</>
                            ) : (
                                <><Ban className="w-4 h-4 mr-2" /> Block User</>
                            )}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    },
]

export function CustomerTable({ data }: { data: User[] }) {
    const [selectedCustomer, setSelectedCustomer] = useState<User | null>(null)
    const [open, setOpen] = useState(false)

    return (
        <>
            <DataTable
                columns={columns}
                data={data}
                searchKey="name"
                onRowClick={(customer) => {
                    setSelectedCustomer(customer)
                    setOpen(true)
                }}
            />

            <CustomerDetailDialog
                customer={selectedCustomer}
                open={open}
                onOpenChange={setOpen}
            />
        </>
    )
}
