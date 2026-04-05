"use client";

import React, { useState } from "react";
import { Camera, X, ZoomIn } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface InspectionPhotoViewerProps {
  photos: string[] | null;
  jobNumber: string;
}

export function InspectionPhotoViewer({
  photos,
  jobNumber,
}: InspectionPhotoViewerProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  if (!photos || photos.length === 0) return null;

  return (
    <>
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-2 text-xs font-medium border-primary/20 hover:bg-primary/5 hover:text-primary transition-colors"
          >
            <Camera className="h-3.5 w-3.5" />
            View Photos
            <span className="ml-1 px-1.5 py-0.5 bg-primary/10 rounded-full text-[10px]">
              {photos.length}
            </span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogTitle className="sr-only">Inspection Photo Gallery</DialogTitle>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <Camera className="h-5 w-5 text-primary" />
              Inspection Photos - {jobNumber}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
            {photos.map((url, index) => (
              <div
                key={url}
                className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-muted/30 cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all shadow-sm"
                onClick={() => setSelectedPhoto(url)}
              >
                <img
                  src={url}
                  alt={`Inspection ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                  <ZoomIn className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Lightbox Dialog */}
      <Dialog
        open={selectedPhoto !== null}
        onOpenChange={(open) => !open && setSelectedPhoto(null)}
      >
        <DialogContent className="max-w-[95vw] lg:max-w-screen-xl p-0 overflow-hidden bg-black/95 border-none dark">
          <DialogTitle className="sr-only">Full Size Inspection Photo</DialogTitle>
          <div className="relative w-full h-[80vh] flex items-center justify-center p-4">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-50 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            {selectedPhoto && (
              <img
                src={selectedPhoto}
                alt="Full size inspection"
                className="max-w-full max-h-full object-contain shadow-2xl animate-in zoom-in-95 duration-200"
              />
            )}
          </div>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium tracking-wide">
             Click outside or press X to close
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
