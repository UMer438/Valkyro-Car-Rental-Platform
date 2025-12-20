"use client";

import { useState, useRef } from "react";
import { UploadCloud, X, CheckCircle2, FileImage } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface FileUploadProps {
    label: string;
    onFileSelect: (file: File | null) => void;
    error?: string;
    accept?: string;
}

export const FileUpload = ({ label, onFileSelect, error, accept = "image/*" }: FileUploadProps) => {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file: File) => {
        setFile(file);
        onFileSelect(file);
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
    };

    const removeFile = () => {
        setFile(null);
        setPreview(null);
        onFileSelect(null);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    return (
        <div className="w-full">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                {label}
            </label>

            {!file ? (
                <div
                    className={cn(
                        "relative h-40 w-full rounded-xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center cursor-pointer",
                        dragActive
                            ? "border-accent bg-accent/5"
                            : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800",
                        error && "border-red-500 bg-red-50 dark:bg-red-900/10"
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        className="hidden"
                        accept={accept}
                        onChange={handleChange}
                    />
                    <div className="flex flex-col items-center text-center p-4">
                        <div className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                            <UploadCloud className="h-5 w-5 text-slate-500" />
                        </div>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            <span className="text-accent hover:underline">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG (max. 5MB)</p>
                    </div>
                </div>
            ) : (
                <div className="relative h-40 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden group">
                    {preview ? (
                        <Image
                            src={preview}
                            alt="Preview"
                            fill
                            className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <FileImage className="w-8 h-8 text-slate-400" />
                        </div>
                    )}

                    <div className="absolute top-2 right-2 flex gap-2">
                        <button
                            onClick={removeFile}
                            className="p-1.5 rounded-full bg-black/50 hover:bg-red-500 text-white transition-colors backdrop-blur-sm"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span className="text-xs text-white truncate font-medium">{file.name}</span>
                    </div>
                </div>
            )}
            {error && <p className="text-xs text-red-500 mt-1.5 font-medium">{error}</p>}
        </div>
    );
};
