"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import imageCompression from "browser-image-compression";

interface AddPhotosButtonProps {
  jobId: string;
  currentPhotos: string[];
  onSuccess: () => void;
}

export function AddPhotosButton({
  jobId,
  currentPhotos,
  onSuccess,
}: AddPhotosButtonProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const remainingSlots = 10 - currentPhotos.length;

  // Generate and clean up local preview URLs
  useEffect(() => {
    if (selectedFiles.length === 0) {
      setPreviews([]);
      return;
    }
    const urls = selectedFiles.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [selectedFiles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (selectedFiles.length + files.length > remainingSlots) {
      toast.error(
        `You can only add ${remainingSlots} more photo${remainingSlots !== 1 ? "s" : ""} (10 max per job).`
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFiles((prev) => [...prev, ...files]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    const uploadedUrls: string[] = [];
    let totalSize = 0;

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];

        const compressed = await imageCompression(file, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1280,
          useWebWorker: true,
          initialQuality: 0.7,
        });

        totalSize += compressed.size;
        if (totalSize > 10 * 1024 * 1024) {
          throw new Error("Total upload size exceeds 10MB limit (compressed).");
        }

        const filename = `damage_${Date.now()}_${i}.jpg`;
        const path = `${jobId}/${filename}`;

        const { error: uploadError } = await supabase.storage
          .from("inspection-photos")
          .upload(path, compressed);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("inspection-photos").getPublicUrl(path);

        uploadedUrls.push(publicUrl);
      }

      // Append new URLs to existing ones in the job record
      const mergedPhotos = [...currentPhotos, ...uploadedUrls];

      const { error: updateError } = await supabase
        .from("job")
        .update({ inspection_photos: mergedPhotos } as any)
        .eq("id", jobId);

      if (updateError) throw updateError;

      toast.success(
        `${uploadedUrls.length} photo${uploadedUrls.length !== 1 ? "s" : ""} uploaded successfully.`
      );

      // Reset local state and notify parent
      setSelectedFiles([]);
      setPreviews([]);
      onSuccess();
    } catch (err: any) {
      console.error("Photo upload error:", err);
      toast.error(err.message || "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  if (remainingSlots <= 0) {
    return (
      <p className="text-xs text-muted-foreground italic">
        Photo limit reached (10/10).
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {/* Thumbnail preview grid */}
      {previews.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {previews.map((url, index) => (
            <div
              key={url}
              className="relative aspect-square rounded-md overflow-hidden border border-border group"
            >
              <img
                src={url}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="absolute top-1 right-1 w-8 h-8 flex items-center justify-center bg-destructive text-destructive-foreground rounded-full shadow-lg border-2 border-background transition-colors active:scale-95"
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Select button */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || selectedFiles.length >= remainingSlots}
          className="gap-2"
        >
          <Camera className="h-4 w-4" />
          {selectedFiles.length === 0 ? "Add Photos" : "Add More"}
        </Button>

        {/* Upload button — only shown when files are staged */}
        {selectedFiles.length > 0 && (
          <Button
            type="button"
            size="sm"
            onClick={handleUpload}
            disabled={isUploading}
            className="bg-primary text-primary-foreground gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              `Upload ${selectedFiles.length} Photo${selectedFiles.length !== 1 ? "s" : ""}`
            )}
          </Button>
        )}

        {selectedFiles.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {selectedFiles.length} selected · {remainingSlots - selectedFiles.length} slots remaining
          </span>
        )}
      </div>

      <p className="text-[10px] text-muted-foreground">
        Max 10 photos per job. Images are compressed before upload.
      </p>
    </div>
  );
}
