"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { customers, vehicles } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface AddCustomerModalProps {
  onCustomerAdded?: () => void;
}

export function AddCustomerModal({ onCustomerAdded }: AddCustomerModalProps) {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<"customer" | "vehicle">("customer");

  // Customer form state
  const [customerName, setCustomerName] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [customerAddress, setCustomerAddress] = React.useState("");

  // Vehicle form state
  const [vehicleRegNumber, setVehicleRegNumber] = React.useState("");
  const [vehicleMake, setVehicleMake] = React.useState("");
  const [vehicleModel, setVehicleModel] = React.useState("");
  const [vehicleYear, setVehicleYear] = React.useState("");
  const [vehicleMileage, setVehicleMileage] = React.useState("");

  const [newCustomerId, setNewCustomerId] = React.useState("");
  // Snapshot of customer data that was last successfully saved to DB.
  // Used to detect whether the form changed before hitting "Next" again.
  const [savedCustomerSnapshot, setSavedCustomerSnapshot] = React.useState<{
    name: string; phone: string; email: string; address: string;
  } | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Fully resets every field back to initial state.
  const fullReset = () => {
    setStep("customer");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setCustomerAddress("");
    setVehicleRegNumber("");
    setVehicleMake("");
    setVehicleModel("");
    setVehicleYear("");
    setVehicleMileage("");
    setNewCustomerId("");
    setSavedCustomerSnapshot(null);
    setError(null);
  };

  const handleCreateCustomer = async () => {
    if (!customerName || customerName.trim().length < 2) {
      setError("Customer Name must be at least 2 characters");
      return;
    }

    const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
    if (!phoneRegex.test(customerPhone)) {
      setError("Please enter a valid phone number");
      return;
    }

    if (customerEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(customerEmail)) {
        setError("Please enter a valid email address");
        return;
      }
    }

    // If the customer was already saved and nothing changed, skip the DB call.
    if (
      newCustomerId &&
      savedCustomerSnapshot &&
      savedCustomerSnapshot.name    === customerName.trim() &&
      savedCustomerSnapshot.phone   === customerPhone.trim() &&
      savedCustomerSnapshot.email   === customerEmail.trim() &&
      savedCustomerSnapshot.address === customerAddress.trim()
    ) {
      setError(null);
      setStep("vehicle");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: profile } = await supabase
        .from("profiles")
        .select("workshop_id")
        .eq("id", user.id)
        .single();

      if (!profile?.workshop_id) throw new Error("Workshop context not found");

      const customerPayload = {
        name:    customerName.trim(),
        phone:   customerPhone.trim(),
        email:   customerEmail.trim() || null,
        address: customerAddress.trim() || null,
      };

      if (newCustomerId) {
        // Customer already exists — update in place.
        const { error: updateError } = await supabase
          .from("customer")
          .update(customerPayload)
          .eq("id", newCustomerId);

        if (updateError) throw updateError;
      } else {
        // First time — insert and capture the new ID.
        const { data, error: insertError } = await supabase
          .from("customer")
          .insert({ workshop_id: profile.workshop_id, ...customerPayload })
          .select()
          .single();

        if (insertError) throw insertError;
        setNewCustomerId(data.id);
      }

      // Record what we just committed so we can skip redundant DB calls.
      setSavedCustomerSnapshot({
        name:    customerPayload.name,
        phone:   customerPayload.phone,
        email:   customerPayload.email ?? "",
        address: customerPayload.address ?? "",
      });

      setStep("vehicle");
    } catch (err: any) {
      console.error("Error saving customer:", err);
      setError(err.message || "Failed to save customer");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateVehicle = async () => {
    if (!vehicleRegNumber || vehicleRegNumber.trim().length < 3) {
      setError("Registration Number is required (min 3 chars)");
      return;
    }

    if (!vehicleMake || !vehicleModel) {
      setError("Make and Model are required");
      return;
    }

    const year = parseInt(vehicleYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear + 1) {
      setError(`Please enter a valid year (1900-${currentYear + 1})`);
      return;
    }

    const mileage = parseInt(vehicleMileage);
    if (vehicleMileage && (isNaN(mileage) || mileage < 0)) {
      setError("Mileage cannot be negative");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const { data: profile } = await supabase
        .from("profiles")
        .select("workshop_id")
        .eq("id", user.id)
        .single();
        
      if (!profile?.workshop_id) throw new Error("Workshop context not found");

      const { error } = await supabase.from("vehicle").insert({
        workshop_id: profile.workshop_id,
        customer_id: newCustomerId,
        reg_number: vehicleRegNumber.toUpperCase(),
        make: vehicleMake,
        model: vehicleModel,
        year: parseInt(vehicleYear),
        current_mileage: vehicleMileage ? parseInt(vehicleMileage) : 0,
      });

      if (error) throw error;

      // Full reset — vehicle successfully created, we're done.
      fullReset();
      setOpen(false);

      if (onCustomerAdded) {
        onCustomerAdded();
      }
    } catch (err: any) {
      console.error("Error creating vehicle:", err);
      setError(err.message || "Failed to create vehicle");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (step === "vehicle") {
      // Back button — return to customer step, preserve all vehicle fields so the
      // user doesn't have to re-enter them if they come back.
      setStep("customer");
      setError(null);
    } else {
      // Cancel from customer step — nothing written to DB yet, safe to close.
      fullReset();
      setOpen(false);
    }
  };

  // Deletes the orphaned customer row (if any), toasts, resets, and closes.
  const abandonAndClose = async () => {
    if (newCustomerId) {
      try {
        await supabase.from("customer").delete().eq("id", newCustomerId);
      } catch (err) {
        console.error("Failed to clean up orphaned customer:", err);
      }
      toast.info("Customer creation abandoned.");
    }
    fullReset();
    setOpen(false);
  };

  // Wire onOpenChange: clicking outside while on vehicle step cleans up the orphan.
  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (step === "vehicle" && newCustomerId) {
        abandonAndClose();
      } else {
        fullReset();
        setOpen(false);
      }
      return;
    }
    setOpen(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground">
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </Button>
      </DialogTrigger>
      <DialogContent
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-card border-border"
        showCloseButton={step === "customer"}
      >
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {step === "customer"
              ? "Add New Customer"
              : "Add Vehicle to Customer"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {step === "customer"
              ? "Enter customer details to get started."
              : "Add at least one vehicle for this customer."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === "customer"
            ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-foreground">
                    Customer Name *
                  </Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-foreground">
                    Phone Number *
                  </Label>
                  <Input
                    id="phone"
                    placeholder="(555) 123-4567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground">
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-foreground">
                    Address
                  </Label>
                  <Textarea
                    id="address"
                    placeholder="Street address, city, state, zip"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="bg-input border-border text-foreground resize-none"
                    rows={3}
                  />
                </div>
              </>
            )
            : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="reg" className="text-foreground">
                    Registration Number *
                  </Label>
                  <Input
                    id="reg"
                    placeholder="ABC-1234"
                    value={vehicleRegNumber}
                    onChange={(e) => setVehicleRegNumber(e.target.value)}
                    className="bg-input border-border text-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2 min-w-0">
                    <Label htmlFor="make" className="text-foreground">
                      Make *
                    </Label>
                    <Input
                      id="make"
                      placeholder="Toyota"
                      value={vehicleMake}
                      onChange={(e) => setVehicleMake(e.target.value)}
                      className="w-full bg-input border-border text-foreground"
                    />
                  </div>

                  <div className="space-y-2 min-w-0">
                    <Label htmlFor="model" className="text-foreground">
                      Model *
                    </Label>
                    <Input
                      id="model"
                      placeholder="Camry"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="w-full bg-input border-border text-foreground"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2 min-w-0">
                    <Label htmlFor="year" className="text-foreground">
                      Year *
                    </Label>
                    <Input
                      id="year"
                      type="number"
                      placeholder="2020"
                      value={vehicleYear}
                      onChange={(e) => setVehicleYear(e.target.value)}
                      className="w-full bg-input border-border text-foreground"
                    />
                  </div>

                  <div className="space-y-2 min-w-0">
                    <Label htmlFor="mileage" className="text-foreground">
                      Initial Mileage
                    </Label>
                    <Input
                      id="mileage"
                      type="number"
                      placeholder="0"
                      value={vehicleMileage}
                      onChange={(e) => setVehicleMileage(e.target.value)}
                      className="w-full bg-input border-border text-foreground"
                    />
                  </div>
                </div>
              </>
            )}

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="pt-4">
          {step === "vehicle" ? (
            // Vehicle step footer: Cancel & Discard full-width on top, Back + Create on bottom row
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                onClick={abandonAndClose}
                disabled={isSaving}
                className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                Cancel & Discard
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  disabled={isSaving}
                  className="flex-1 border-border text-foreground hover:bg-muted bg-transparent"
                >
                  Back
                </Button>
                <Button
                  onClick={handleCreateVehicle}
                  disabled={isSaving}
                  className="flex-1 bg-primary text-primary-foreground"
                >
                  {isSaving
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : "Create Customer & Vehicle"}
                </Button>
              </div>
            </div>
          ) : (
            // Customer step footer: Cancel + Next
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={handleClose}
                className="border-border text-foreground hover:bg-muted bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateCustomer}
                disabled={isSaving}
                className="bg-primary text-primary-foreground min-w-[80px]"
              >
                {isSaving
                  ? <Loader2 className="h-4 w-4 animate-spin" />
                  : "Save & Next"}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
