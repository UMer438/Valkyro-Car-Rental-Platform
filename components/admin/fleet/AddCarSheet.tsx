"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { createCar } from "@/actions/admin"
import { UploadButton } from "@/lib/uploadthing"
import { useRouter } from "next/navigation"
import Image from "next/image"

export function AddCarSheet() {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [imageUrl, setImageUrl] = useState("")
    const router = useRouter()

    const { register, handleSubmit, reset, setValue } = useForm({
        defaultValues: {
            make: "",
            model: "",
            year: 2024,
            plateNumber: "",
            category: "Sedan",
            transmission: "Automatic",
            fuelType: "Petrol",
            seats: 4,
            status: "AVAILABLE",
            rateSelf: "5000",
            rateDriver: "8000"
        }
    })

    interface CarFormData {
        make: string;
        model: string;
        year: number;
        category: string;
        transmission: string;
        fuelType: string;
        seats: number;
        plateNumber: string;
        rateSelf: string;
        rateDriver: string;
    }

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

    const onSubmit = async (data: CarFormData) => {
        if (!imageUrl) {
            toast.error("Please upload a car image")
            return
        }

        setIsLoading(true)

        const formData = new FormData()
        formData.append("make", data.make)
        formData.append("model", data.model)
        formData.append("year", data.year.toString())
        formData.append("category", data.category)
        formData.append("transmission", data.transmission)
        formData.append("fuelType", data.fuelType)
        formData.append("seats", data.seats.toString())
        formData.append("plateNumber", data.plateNumber)
        formData.append("rateSelfDrive", data.rateSelf)
        formData.append("rateWithDriver", data.rateDriver)
        formData.append("imageUrl", imageUrl)

        const result = await createCar(formData)

        if (result.error) {
            toast.error(result.error)
        } else {
            toast.success("Car added to fleet successfully")
            setOpen(false)
            reset()
            setImageUrl("")
            router.refresh()
        }
        setIsLoading(false)
    }

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button className="bg-slate-900 text-white hover:bg-slate-800 gap-2">
                    <Plus className="w-4 h-4" /> Add Car
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="sm:max-w-xl overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Add New Vehicle</SheetTitle>
                    <SheetDescription>
                        Add a new car to your fleet. Fill in all details carefully.
                    </SheetDescription>
                </SheetHeader>

	                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
	                    {/* Image Upload Area */}
	                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50">
	                        {imageUrl ? (
	                            <div className="relative w-full h-40 mb-4">
	                                <Image
	                                    src={imageUrl}
                                    alt="Car preview"
                                    fill
                                    unoptimized
                                    className="object-cover rounded-md"
                                />
                            </div>
                        ) : (
	                            <div className="mb-4 text-center">
	                                <p className="text-sm font-medium text-slate-700 mb-2">Upload Car Image</p>
	                                <UploadButton
	                                    endpoint="imageUploader"
	                                    onBeforeUploadBegin={filterUnsupportedImages}
	                                    onClientUploadComplete={(res) => {
	                                        const file = res?.[0]
	                                        const url = file?.ufsUrl ?? file?.url
	                                        if (url) {
	                                            setImageUrl(url)
	                                            toast.success("Image uploaded")
	                                        } else {
	                                            toast.error("Upload succeeded but no image URL was returned")
	                                        }
	                                    }}
	                                    onUploadError={(error: Error) => {
	                                        toast.error(`ERROR! ${error.message}`)
	                                    }}
	                                />
	                                <p className="text-[10px] text-slate-400 mt-2">Recommended: 1200x800px (3:2 ratio)</p>
	                            </div>
	                        )}
                        {imageUrl && (
                            <Button variant="outline" size="sm" onClick={() => setImageUrl("")} type="button">
                                Remove Image
                            </Button>
                        )}
                    </div>

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="make">Make</Label>
                            <Input id="make" placeholder="Toyota" {...register("make", { required: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="model">Model</Label>
                            <Input id="model" placeholder="Camry Hybrid" {...register("model", { required: true })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="year">Year</Label>
                            <Input id="year" type="number" placeholder="2024" {...register("year", { required: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="plate">Plate Number</Label>
                            <Input id="plate" placeholder="ABC-123" className="uppercase" {...register("plateNumber", { required: true })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select onValueChange={(val) => setValue("category", val)} defaultValue="Sedan">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Economy">Economy</SelectItem>
                                    <SelectItem value="Sedan">Sedan</SelectItem>
                                    <SelectItem value="SUV">SUV</SelectItem>
                                    <SelectItem value="Luxury">Luxury</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Transmission</Label>
                            <Select onValueChange={(val) => setValue("transmission", val)} defaultValue="Automatic">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select transmission" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Automatic">Automatic</SelectItem>
                                    <SelectItem value="Manual">Manual</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Fuel Type</Label>
                            <Select onValueChange={(val) => setValue("fuelType", val)} defaultValue="Petrol">
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Fuel" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Petrol">Petrol</SelectItem>
                                    <SelectItem value="Diesel">Diesel</SelectItem>
                                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                                    <SelectItem value="Electric">Electric</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="seats">Seats</Label>
                            <Input id="seats" type="number" {...register("seats", { required: true })} />
                        </div>
                    </div>


                    {/* Pricing Section */}
                    <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-900">Pricing Configuration</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="rateSelf">Daily Rate (Self-Drive)</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-slate-500 text-sm">PKR</span>
                                    <Input id="rateSelf" type="number" className="pl-12" placeholder="5000" {...register("rateSelf")} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="rateDriver">Daily Rate (With Driver)</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-slate-500 text-sm">PKR</span>
                                    <Input id="rateDriver" type="number" className="pl-12" placeholder="8000" {...register("rateDriver")} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <SheetFooter className="mt-8">
                        <SheetClose asChild>
                            <Button variant="outline" type="button">Cancel</Button>
                        </SheetClose>
                        <Button type="submit" isLoading={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                            Create Vehicle
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
