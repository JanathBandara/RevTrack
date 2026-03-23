"use client";

import React, { useEffect, useState } from "react";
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
import { Loader2 } from "lucide-react";

export function AddJobModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [workshopId, setWorkshopId] = useState<number | null>(null);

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

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  const resetForm = () => {
    setSelectedVehicleId("");
    setComplaint("");
    setScheduledDate("");
    setMileageIn("");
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

      // 4.5 Create Related Invoice
      const { error: invoiceError } = await supabase
        .from("invoice")
        .insert({
          workshop_id: workshopId,
          job_id: newJob.id,
          status: "UNPAID",
          total_amount: 0,
        });

      if (invoiceError) throw invoiceError;

      // 5. Post-Submit
      setOpen(false);
      resetForm();
      window.location.reload();
    } catch (err: any) {
      console.error("Error creating job:", err);
      alert(`Error creating job: ${err.message}`);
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

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Job"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
