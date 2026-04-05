"use client";

import React, { useEffect, useState, useRef } from "react";
import { Car, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VehicleCombobox } from "@/components/vehicle-combobox";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Loader2, Camera, X, ImageIcon } from "lucide-react";
import imageCompression from "browser-image-compression";

export function AddJobModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [workshopId, setWorkshopId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Photo states
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [createdJobId, setCreatedJobId] = useState<string | null>(null);

  // Job fields
  const [complaint, setComplaint] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [mileageIn, setMileageIn] = useState("");

  useEffect(() => {
    async function fetchVehicles() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data: profile } = await supabase
        .from("profiles")
        .select("workshop_id")
        .eq("id", user.id)
        .single();
        
      if (!profile?.workshop_id) return;
      setWorkshopId(profile.workshop_id);

      const { data, error } = await supabase
        .from("vehicle")
        .select("id, reg_number, make, model, current_mileage, customer(name)")
        .eq("workshop_id", profile.workshop_id)
        .order("reg_number");

      if (error) {
        console.error("Error fetching vehicles:", error);
      } else {
        setVehicles(data || []);
      }
    }

    if (open) {
      fetchVehicles();
    }
  }, [open]);

  // Handle preview generation and cleanup
  useEffect(() => {
    if (selectedFiles.length === 0) {
      setPreviewUrls([]);
      return;
    }

    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    // Cleanup URLs on change or unmount to prevent memory leaks
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  const resetForm = () => {
    setSelectedVehicleId("");
    setComplaint("");
    setScheduledDate("");
    setMileageIn("");
    setSelectedFiles([]);
    setPreviewUrls([]);
    setIsUploading(false);
    setCreatedJobId(null);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedVehicleId) {
      toast.error("Please select a vehicle");
      return;
    }

    if (!complaint || complaint.trim().length < 5) {
      toast.error("Complaint must be at least 5 characters");
      return;
    }

    if (!scheduledDate) {
      toast.error("Please select a scheduled date");
      return;
    }

    const mileage = mileageIn ? parseInt(mileageIn) : 0;
    if (mileageIn && (isNaN(mileage) || mileage < 0)) {
        toast.error("Mileage cannot be negative");
        return;
    }

    setLoading(true);

    try {
      let jobId = createdJobId;
      let jobNumber = "";

      // 1. Create Job if not already created (Retry logic)
      if (!jobId) {
        // 3. Smart Mileage Logic
        const finalMileageValue = mileageIn
          ? parseInt(mileageIn)
          : (selectedVehicle?.current_mileage || 0);

        // 4. Submit Logic
        const { data: newJob, error: jobError } = await supabase
          .from("job")
          .insert({
            workshop_id: workshopId,
            vehicle_id: selectedVehicleId,
            complaint,
            scheduled_date: scheduledDate,
            mileage_in: finalMileageValue,
            status: "PENDING",
          } as any)
          .select()
          .single();

        if (jobError) throw jobError;
        jobId = newJob.id;
        jobNumber = newJob.job_number;
        setCreatedJobId(jobId);

        // 4.5 Create Related Invoice
        const { error: invoiceError } = await supabase
          .from("invoice")
          .insert({
            workshop_id: workshopId,
            job_id: jobId,
            status: "UNPAID",
            total_amount: 0,
          });

        if (invoiceError) throw invoiceError;
      } else {
        // If retrying, we need the job_number for the path
        const { data: existingJob } = await supabase
          .from("job")
          .select("job_number")
          .eq("id", jobId)
          .single();
        jobNumber = existingJob?.job_number || "JOB";
      }

      // 2. Handle Photos
      if (selectedFiles.length > 0) {
        setIsUploading(true);
        const uploadedUrls: string[] = [];
        let totalSize = 0;

        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          
          // Compression
          const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1280,
            useWebWorker: true,
            initialQuality: 0.7,
          };
          
          const compressedFile = await imageCompression(file, options);
          totalSize += compressedFile.size;
          
          // 10MB Total Limit Check
          if (totalSize > 10 * 1024 * 1024) {
            throw new Error("Total upload size exceeds 10MB limit (compressed)");
          }

          const filename = `damage_${Date.now()}_${i}.jpg`;
          const path = `inspection-photos/${jobId}/${filename}`;

          const { error: uploadError } = await supabase.storage
            .from("inspection-photos")
            .upload(path, compressedFile);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from("inspection-photos")
            .getPublicUrl(path);

          uploadedUrls.push(publicUrl);
        }

        // 3. Update Job with Photo URLs
        const { error: updateError } = await supabase
          .from("job")
          .update({ inspection_photos: uploadedUrls } as any)
          .eq("id", jobId);

        if (updateError) throw updateError;
      }

      // 5. Post-Submit
      toast.success("Job created successfully!");
      setOpen(false);
      resetForm();
      window.location.reload();
    } catch (err: any) {
      console.error("Error in job submission:", err);
      toast.error(err.message || "Something went wrong during submission");
      setIsUploading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      resetForm();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          Add New Job
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Create New Job
          </DialogTitle>
          <DialogDescription>
            Add a new repair job for a vehicle
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Vehicle Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              Select Vehicle *
            </Label>
            <VehicleCombobox
              value={selectedVehicleId}
              onSelect={setSelectedVehicleId}
              vehicles={vehicles}
              placeholder="Search by reg number, owner, or model..."
            />

            {selectedVehicle && (
              <div className="mt-4 p-4 bg-muted rounded-lg border border-border">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Registration:</span>
                    <p className="font-semibold uppercase">
                      {selectedVehicle.reg_number}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Owner:</span>
                    <p className="font-semibold">
                      {selectedVehicle.customer?.name || "No Owner"}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Model:</span>
                    <p className="font-semibold">
                      {selectedVehicle.make} {selectedVehicle.model}
                    </p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">
                      Last Recorded Mileage:
                    </span>
                    <p className="font-semibold">
                      {selectedVehicle.current_mileage?.toLocaleString()} km
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Job Details */}
          <div className="space-y-3">
            <Label htmlFor="complaint" className="text-base font-semibold">
              Complaint / Description *
            </Label>
            <Textarea
              id="complaint"
              placeholder="Describe the customer's complaint and work to be done"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              className="resize-none"
              rows={4}
              required
            />
          </div>

          {/* Mileage (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label
                htmlFor="mileage"
                className="text-base font-semibold flex items-center gap-2"
              >
                <Car className="h-4 w-4" />
                Mileage In (Optional)
              </Label>
              <Input
                id="mileage"
                type="number"
                placeholder="Defaults to vehicle current km"
                value={mileageIn}
                onChange={(e) => setMileageIn(e.target.value)}
              />
            </div>

            {/* Scheduled Date */}
            <div className="space-y-3">
              <Label
                htmlFor="scheduled-date"
                className="text-base font-semibold"
              >
                Scheduled Date *
              </Label>
              <Input
                id="scheduled-date"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Vehicle Inspection (Photos) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">
                Vehicle Inspection
              </Label>
              <span className="text-xs text-muted-foreground">
                {selectedFiles.length} / 10 photos
              </span>
            </div>

            {/* Thumbnail Grid */}
            {previews.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-2">
                {previews.map((url, index) => (
                  <div
                    key={url}
                    className="relative aspect-square rounded-md overflow-hidden border border-border group"
                  >
                    <img
                      src={url}
                      alt={`Preview ${index}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newFiles = [...selectedFiles];
                        newFiles.splice(index, 1);
                        setSelectedFiles(newFiles);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      className="absolute top-1 right-1 w-8 h-8 flex items-center justify-center bg-destructive text-destructive-foreground rounded-full shadow-lg border-2 border-background transition-colors active:scale-95"
                      aria-label="Remove photo"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Custom Upload Button */}
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  document.getElementById("photo-upload")?.click()
                }
                disabled={selectedFiles.length >= 10 || isUploading}
                className="gap-2"
              >
                <Camera className="h-4 w-4" />
                {selectedFiles.length === 0 ? "Add Photos" : "Add More"}
              </Button>
              <input
                id="photo-upload"
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (selectedFiles.length + files.length > 10) {
                    toast.error("Maximum 10 photos allowed per job");
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                    return;
                  }
                  setSelectedFiles([...selectedFiles, ...files]);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className="hidden"
              />
            </div>
            <p className="text-[10px] text-muted-foreground">
              Max 10 photos. Recommended width 1280px.
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary"
              disabled={loading || isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading Photos...
                </>
              ) : loading ? (
                "Creating..."
              ) : (
                "Create Job"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
