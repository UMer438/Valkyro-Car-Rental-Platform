"use client"

import { useState } from "react"
import type { Car } from "@/types/car"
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
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { updateCarStatus, deleteCar, updateCarDetails } from "@/actions/admin"
import { toast } from "sonner"
import Image from "next/image"
import { Trash2, Save } from "lucide-react"
import { UploadButton } from "@/lib/uploadthing"

interface CarDetailDialogProps {
    car: Car | null
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function CarDetailDialog({ car, open, onOpenChange }: CarDetailDialogProps) {
    const [status, setStatus] = useState<string>(car?.status || "AVAILABLE")
    const [rateSelf, setRateSelf] = useState<string>(car?.rates?.selfDrive?.toString() || "")
    const [rateDriver, setRateDriver] = useState<string>(car?.rates?.withDriver?.toString() || "")
    const [imageUrl, setImageUrl] = useState<string>(car?.image || "")
    const [isUpdating, setIsUpdating] = useState(false)

    if (!car) return null

    const filterUnsupportedImages = (files: File[]) => {
        const supported = files.filter((file) => {
            const t = String(file.type || "").toLowerCase();
            const n = String(file.name || "").toLowerCase();
            return !(t.includes("heic") || t.includes("heif") || n.endsWith(".heic") || n.endsWith(".heif") || n.endsWith(".heics") || n.endsWith(".heifs"));
        });
        if (supported.length !== files.length) {
            toast.error("HEIC/HEIF images aren’t supported. Please upload JPG/PNG/WebP.");
        }
        return supported;
    };

    const handleSave = async () => {
        setIsUpdating(true)

        // 1. Update Status
        const statusRes = await updateCarStatus(car.id, status as import("@/types/car").CarStatus)

        // 2. Update Details (Rates & Image)
        const detailsRes = await updateCarDetails(car.id, {
            rateSelfDrive: parseFloat(rateSelf),
            rateWithDriver: parseFloat(rateDriver),
            imageUrl: imageUrl
        })

        setIsUpdating(false)

        if (statusRes.error || detailsRes.error) {
            toast.error(statusRes.error || detailsRes.error)
        } else {
            toast.success("Car updated successfully")
            onOpenChange(false)
        }
    }

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to PERMANENTLY delete this car? This cannot be undone.")) return
        const result = await deleteCar(car.id)
        if (result.error) toast.error(result.error)
        else {
            toast.success("Car deleted from fleet")
            onOpenChange(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="max-w-3xl w-[95vw] max-h-[90vh] overflow-y-auto sm:rounded-2xl grid gap-6 bg-slate-900 text-white border-slate-800"
                style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', position: 'fixed' }}
            >
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-2xl text-white">
                        {car.make} {car.model}
                        <Badge variant="outline" className="text-base font-normal text-slate-300 border-slate-600">
                            {car.year}
                        </Badge>
                    </DialogTitle>
                </DialogHeader>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Left Column: Image & Basic Info */}
                    <div className="space-y-6">
                        <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-700 shadow-sm group">
                            {imageUrl ? (
                                <Image
                                    src={imageUrl}
                                    alt={car.model}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-slate-950 text-sm text-slate-400">
                                    No image uploaded
                                </div>
                            )}
                            {/* Hover Overlay for Upload */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4">
                                <p className="text-white font-medium mb-2">Change Image</p>
                                <div className="bg-slate-800 p-2 rounded-lg">
                                    <UploadButton
                                        endpoint="imageUploader"
                                        onBeforeUploadBegin={filterUnsupportedImages}
                                        onClientUploadComplete={(res) => {
                                            const file = res?.[0]
                                            const url = file?.ufsUrl ?? file?.url
                                            if (url) {
                                                setImageUrl(url)
                                                toast.success("Image updated. Click 'Save Changes' to persist.")
                                            } else {
                                                toast.error("Upload succeeded but no image URL was returned")
                                            }
                                        }}
                                        onUploadError={(error: Error) => {
                                            toast.error(`Upload Failed: ${error.message}`)
                                        }}
                                        appearance={{
                                            button: "bg-blue-600 text-white hover:bg-blue-700 text-sm px-4 py-2",
                                            allowedContent: "hidden"
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                <Label className="text-slate-400 text-xs uppercase">Plate Number</Label>
                                <p className="font-mono font-medium text-lg text-white">{car.plateNumber || "N/A"}</p>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                <Label className="text-slate-400 text-xs uppercase">Transmission</Label>
                                <p className="font-medium text-lg text-white">{car.transmission}</p>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                <Label className="text-slate-400 text-xs uppercase">Fuel Type</Label>
                                <p className="font-medium text-lg text-white">{car.fuelType}</p>
                            </div>
                            <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                <Label className="text-slate-400 text-xs uppercase">Category</Label>
                                <p className="font-medium text-lg text-white">{car.category}</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Controls & Rates */}
                    <div className="space-y-8">
                        <div>
                            <h3 className="font-semibold text-lg mb-4 text-white">Manage Details</h3>
                            <div className="space-y-4 bg-slate-800 p-6 rounded-xl border border-slate-700">

                                <div className="space-y-2">
                                    <Label className="text-slate-300">Current Status</Label>
                                    <Select
                                        value={status}
                                        onValueChange={setStatus}
                                    >
                                        <SelectTrigger className="w-full bg-slate-950 text-white border-slate-600">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-slate-900 border-slate-700 text-white">
                                            <SelectItem value="AVAILABLE" className="focus:bg-slate-800 focus:text-white">Available for Rent</SelectItem>
                                            <SelectItem value="BOOKED" className="focus:bg-slate-800 focus:text-white">Currently Booked</SelectItem>
                                            <SelectItem value="MAINTENANCE" className="focus:bg-slate-800 focus:text-white">In Maintenance</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-slate-700">
                                    <Label className="text-slate-300">Update Pricing (PKR)</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs text-slate-500">Self Drive</Label>
                                            <Input
                                                type="number"
                                                value={rateSelf}
                                                onChange={(e) => setRateSelf(e.target.value)}
                                                className="bg-slate-950 border-slate-600 text-white"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs text-slate-500">With Driver</Label>
                                            <Input
                                                type="number"
                                                value={rateDriver}
                                                onChange={(e) => setRateDriver(e.target.value)}
                                                className="bg-slate-950 border-slate-600 text-white"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    className="w-full bg-blue-600 text-white hover:bg-blue-700 mt-2"
                                    onClick={handleSave}
                                    disabled={isUpdating}
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    Save Changes
                                </Button>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold text-lg mb-4 text-red-500">Danger Zone</h3>
                            <Button
                                variant="destructive"
                                className="w-full bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white border border-red-600/20 shadow-none transition-colors"
                                onClick={handleDelete}
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Remove Car from Fleet
                            </Button>
                        </div>
                    </div>
                </div>

                <DialogFooter className="sm:justify-between border-t border-slate-800 pt-6 mt-2">
                    <p className="text-xs text-slate-500 self-center">Car ID: {car.id}</p>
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
