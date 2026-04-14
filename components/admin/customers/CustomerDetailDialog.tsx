"use client"

import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { blockUser, unblockUser } from "@/actions/admin"
import { toast } from "sonner"
import Image from "next/image"
import { Ban, CheckCircle } from "lucide-react"
import { format } from "date-fns"
import type { CustomerRow } from "@/types/customer"

interface CustomerDetailDialogProps {
    customer: CustomerRow | null
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function CustomerDetailDialog({ customer, open, onOpenChange }: CustomerDetailDialogProps) {
    const [isUpdating, setIsUpdating] = useState(false)

    if (!customer) return null

    const handleBlockToggle = async () => {
        setIsUpdating(true)
        try {
            if (customer.isBlocked) {
                await unblockUser(customer.id)
                toast.success("User unlocked successfully")
            } else {
                await blockUser(customer.id)
                toast.success("User blocked successfully")
            }
            onOpenChange(false)
        } catch {
            toast.error("Failed to update user status")
        } finally {
            setIsUpdating(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto sm:rounded-2xl grid gap-6 bg-slate-900 text-white border-slate-800"
                style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', position: 'fixed' }}
            >
                <DialogHeader>
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full overflow-hidden relative border-2 border-slate-700">
                            {customer.image ? (
                                <Image
                                    src={customer.image}
                                    alt={customer.name || "User"}
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div className="h-full w-full bg-slate-800 flex items-center justify-center text-xl font-bold text-slate-500">
                                    {(customer.name || "?").charAt(0)}
                                </div>
                            )}
                        </div>
                        <div>
                            <DialogTitle className="text-2xl text-white">
                                {customer.name || "Unnamed User"}
                            </DialogTitle>
                            <p className="text-slate-400 text-sm">{customer.email}</p>
                        </div>
                        <div className="ml-auto flex gap-2">
                            {customer.isBlocked && (
                                <Badge variant="destructive" className="bg-red-900/50 text-red-200 border-red-800">
                                    BLOCKED
                                </Badge>
                            )}
                            <Badge variant="outline" className={`border-slate-700 ${customer.verificationStatus === "VERIFIED" ? "text-green-400 bg-green-900/20" :
                                customer.verificationStatus === "REJECTED" ? "text-red-400" :
                                    "text-yellow-400"
                                }`}>
                                {customer.verificationStatus}
                            </Badge>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6">
                    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-4">
                        <h3 className="font-semibold text-lg text-white mb-2">Contact Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-slate-500 text-xs uppercase">Customer ID</Label>
                                {/* serialNumber exists after migration */}
                                <p className="text-slate-200 font-medium font-mono text-xl">#{customer.serialNumber}</p>
                            </div>
                            <div>
                                <Label className="text-slate-500 text-xs uppercase">Phone</Label>
                                <p className="text-slate-200 font-medium">{customer.phone || "Not set"}</p>
                            </div>
                            <div>
                                <Label className="text-slate-500 text-xs uppercase">Username</Label>
                                <p className="text-slate-200 font-medium font-mono">{customer.username || "N/A"}</p>
                            </div>
                            <div>
                                <Label className="text-slate-500 text-xs uppercase">Joined Date</Label>
                                <p className="text-slate-200 font-medium">
                                    {format(new Date(customer.createdAt), "MMM d, yyyy")}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Administrative Actions */}
                    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 space-y-4">
                        <h3 className="font-semibold text-lg text-white mb-2">Account Actions</h3>
                        <Button
                            variant={customer.isBlocked ? "primary" : "destructive"}
                            className={`w-full justify-start ${customer.isBlocked ? "bg-green-600 hover:bg-green-700" : "bg-red-900/20 text-red-400 hover:bg-red-900/40"}`}
                            onClick={handleBlockToggle}
                            disabled={isUpdating}
                        >
                            {customer.isBlocked ? (
                                <><CheckCircle className="w-4 h-4 mr-2" /> Unblock User Account</>
                            ) : (
                                <><Ban className="w-4 h-4 mr-2" /> Block User Access</>
                            )}
                        </Button>
                    </div>
                </div>

                <DialogFooter className="sm:justify-between border-t border-slate-800 pt-6 mt-2">
                    <p className="text-xs text-slate-500 self-center">Last Updated: {format(new Date(customer.updatedAt), "MMM d, yyyy")}</p>
                    <Button
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        className="text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
