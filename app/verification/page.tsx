"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowRight, ShieldCheck, X } from "lucide-react";
import { MotionWrapper } from "@/components/ui/MotionWrapper";
import { useRouter, useSearchParams } from "next/navigation";
import { UploadButton } from "@/lib/uploadthing";
import { submitVerificationDocs } from "@/actions/customer";
import { toast } from "sonner";

export default function VerificationPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    // const carId = searchParams.get("carId");

    const [urls, setUrls] = useState<{
        cnicFront: string;
        cnicBack: string;
        license: string;
    }>({
        cnicFront: "",
        cnicBack: "",
        license: "",
    });

    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!urls.cnicFront || !urls.cnicBack || !urls.license) {
            toast.error("Please upload all required documents");
            return;
        }

        setIsLoading(true);

        const result = await submitVerificationDocs({
            cnicFront: urls.cnicFront,
            cnicBack: urls.cnicBack,
            licenseFront: urls.license
        });

        setIsLoading(false);

        if (result.error) {
            toast.error(result.error);
            return;
        }

        toast.success("Documents verified successfully!");

        // Pass all existing params + ensure mode is self
        const query = new URLSearchParams(searchParams.toString());
        query.set("mode", "self");

        router.push(`/checkout?${query.toString()}`);
    };

    return (
        <main className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-20 pb-20 px-4">
            <div className="max-w-2xl mx-auto">
                <MotionWrapper>
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
                            Identity Verification
                        </h1>
                        <p className="text-slate-500">
                            To ensure a safe experience for everyone, we need to verify your identity for Self-Drive.
                        </p>
                    </div>
                </MotionWrapper>

                <MotionWrapper delay={0.1}>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-6 md:p-8">

                        {/* Warning Alert */}
                        <div className="mb-8 p-4 bg-orange-50 dark:bg-orange-900/10 rounded-xl border border-orange-100 dark:border-orange-900/20 flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-500 shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-bold text-orange-800 dark:text-orange-400">Important Requirement</h4>
                                <p className="text-sm text-orange-700 dark:text-orange-300/80 mt-1">
                                    You must present your <span className="font-semibold underline">Original CNIC</span> and <span className="font-semibold underline">Driving License</span> at the time of car pickup. Copies will not be accepted on location.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* CNIC Front */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">CNIC Front</label>
                                    {urls.cnicFront ? (
                                        <div className="relative h-32 w-full rounded-lg overflow-hidden border">
                                            <Image src={urls.cnicFront} alt="CNIC Front" fill className="object-cover" />
                                            <button type="button" onClick={() => setUrls(prev => ({ ...prev, cnicFront: "" }))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 z-10"><X className="w-3 h-3" /></button>
                                        </div>
                                    ) : (
                                        <UploadButton
                                            endpoint="imageUploader"
                                            onClientUploadComplete={(res) => {
                                                console.log("Upload Response:", res);
                                                if (res?.[0]) {
                                                    const url = res[0].url || res[0].ufsUrl;
                                                    setUrls(prev => ({ ...prev, cnicFront: url }));
                                                }
                                                toast.success("Uploaded!");
                                            }}
                                            onUploadError={(error: Error) => { toast.error(`Error: ${error.message}`); }}
                                        />
                                    )}
                                </div>

                                {/* CNIC Back */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">CNIC Back</label>
                                    {urls.cnicBack ? (
                                        <div className="relative h-32 w-full rounded-lg overflow-hidden border">
                                            <Image src={urls.cnicBack} alt="CNIC Back" fill className="object-cover" />
                                            <button type="button" onClick={() => setUrls(prev => ({ ...prev, cnicBack: "" }))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 z-10"><X className="w-3 h-3" /></button>
                                        </div>
                                    ) : (
                                        <UploadButton
                                            endpoint="imageUploader"
                                            onClientUploadComplete={(res) => {
                                                console.log("Upload Response:", res);
                                                if (res?.[0]) {
                                                    const url = res[0].url || res[0].ufsUrl;
                                                    setUrls(prev => ({ ...prev, cnicBack: url }));
                                                }
                                                toast.success("Uploaded!");
                                            }}
                                            onUploadError={(error: Error) => { toast.error(`Error: ${error.message}`); }}
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                {/* License */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Driving License (Front)</label>
                                    {urls.license ? (
                                        <div className="relative h-40 w-full rounded-lg overflow-hidden border">
                                            <Image src={urls.license} alt="License" fill className="object-cover" />
                                            <button type="button" onClick={() => setUrls(prev => ({ ...prev, license: "" }))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 z-10"><X className="w-3 h-3" /></button>
                                        </div>
                                    ) : (
                                        <UploadButton
                                            endpoint="imageUploader"
                                            onClientUploadComplete={(res) => {
                                                console.log("Upload Response:", res);
                                                if (res?.[0]) {
                                                    const url = res[0].url || res[0].ufsUrl;
                                                    setUrls(prev => ({ ...prev, license: url }));
                                                }
                                                toast.success("Uploaded!");
                                            }}
                                            onUploadError={(error: Error) => { toast.error(`Error: ${error.message}`); }}
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="pt-4">
                                <div className="flex items-center gap-2 mb-6 justify-center text-slate-500 text-sm">
                                    <ShieldCheck className="w-4 h-4 text-green-500" />
                                    <span>Your data is encrypted and secure.</span>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    size="lg"
                                    isLoading={isLoading}
                                    rightIcon={<ArrowRight className="w-4 h-4" />}
                                >
                                    Verify & Continue
                                </Button>
                            </div>
                        </form>

                    </div>
                </MotionWrapper>
            </div>
        </main>
    );
}
