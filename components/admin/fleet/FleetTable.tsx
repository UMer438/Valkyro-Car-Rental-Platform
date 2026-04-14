"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown } from "lucide-react"


import { DataTable } from "@/components/ui/data-table"
import type { Car, CarStatus } from "@/types/car"
import Image from "next/image"

const StatusBadge = ({ status }: { status: string }) => {
    const s = status?.toUpperCase();
    switch (s) {
        case "AVAILABLE":
            return <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">Available</span>
        case "BOOKED":
            return <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">Booked</span>
        case "MAINTENANCE":
            return <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">Maintenance</span>
        default:
            return <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">{status}</span>
    }
}

import { Button } from "@/components/ui/button"

export const columns: ColumnDef<Car>[] = [
    {
        accessorKey: "fleetNumber", // Virtual accessor, mapped manually in cell
        header: "Car #",
        cell: ({ row }) => {
            // fleetNumber is a virtual field
            const fleetNum = row.original.fleetNumber;
            return <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded border border-slate-200">#{fleetNum ?? "?"}</span>
        }
    },
    {
        accessorKey: "image",
        header: "Car",
        cell: ({ row }) => {
            if (!row.original.image) {
                return (
                    <div className="flex h-12 w-20 items-center justify-center rounded-md bg-slate-100 text-[10px] text-slate-500">
                        No image
                    </div>
                )
            }
            return <div className="relative h-12 w-20 rounded-md overflow-hidden bg-slate-100">
                <Image
                    src={row.original.image}
                    alt={row.original.model}
                    fill
                    unoptimized
                    className="object-cover"
                />
            </div>
        }
    },
    {
        accessorKey: "model",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="p-0 hover:bg-transparent"
                >
                    Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => (
            <div>
                <div className="font-medium text-slate-900">{row.original.make} {row.original.model}</div>
                <div className="text-xs text-slate-500">{row.original.year} • {row.original.transmission}</div>
            </div>
        )
    },

    {
        accessorKey: "plateNumber",
        header: "Plate No",
        cell: ({ row }) => <span className="font-mono text-xs font-semibold text-slate-900 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm">{row.original.plateNumber || "N/A"}</span>
    },
    {
        accessorKey: "pricePerDay",
        header: "Daily Rate",
        cell: ({ row }) => {
            return (
                <div className="flex flex-col">
                    <span className="text-sm font-medium">PKR {row.original.rates?.selfDrive?.toLocaleString()}</span>
                    <span className="text-xs text-slate-500">Self Drive</span>
                </div>
            )
        }
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status as CarStatus} />
    },

]

import { useState } from "react"
import { CarDetailDialog } from "./CarDetailDialog"

export function FleetTable({ data }: { data: Car[] }) {
    const [selectedCar, setSelectedCar] = useState<Car | null>(null)
    const [open, setOpen] = useState(false)

    return (
        <>
            <DataTable
                columns={columns}
                data={data}
                searchKey="model"
                onRowClick={(car) => {
                    setSelectedCar(car)
                    setOpen(true)
                }}
            />

            <CarDetailDialog
                key={selectedCar?.id}
                car={selectedCar}
                open={open}
                onOpenChange={setOpen}
            />
        </>
    )
}
