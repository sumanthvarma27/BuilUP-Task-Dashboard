"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { uploadDocument } from "@/app/actions/documents";
import { Loader2, Paperclip, Upload } from "lucide-react";

export function DocumentUploadButton({ projectId, variant = "outline", size = "default", className, children }: {
    projectId: string,
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link",
    size?: "default" | "sm" | "lg" | "icon",
    className?: string,
    children?: React.ReactNode
}) {
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !projectId) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("projectId", projectId);

        try {
            await uploadDocument(formData);
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload document");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    return (
        <>
            <input
                type="file"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
            />
            <Button
                variant={variant}
                size={size}
                className={className}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
            >
                {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : (children ? null : <Upload className="w-4 h-4 mr-2" />)}
                {isUploading ? "Uploading..." : (children || "Upload Document")}
            </Button>
        </>
    );
}
