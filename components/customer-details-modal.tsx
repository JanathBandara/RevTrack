"use client";

import * as React from "react";
import { Check, Edit2, Loader2, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Customer, Vehicle } from "@/lib/data";
import { customers, vehicles } from "@/lib/data";
import { supabase } from "@/lib/supabase";

interface CustomerDetailsModalProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomerDetailsModal({
  customer,
  open,
  onOpenChange,
}: CustomerDetailsModalProps) {
  const [editMode, setEditMode] = React.useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = React.useState(false);
  const [showAddVehicle, setShowAddVehicle] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Edit state
  const [editName, setEditName] = React.useState(customer?.name || "");
  const [editPhone, setEditPhone] = React.useState(customer?.phone || "");
  const [editEmail, setEditEmail] = React.useState(customer?.email || "");
  const [editAddress, setEditAddress] = React.useState(customer?.address || "");

  // Add vehicle state
  const [newVehicleRegNumber, setNewVehicleRegNumber] = React.useState("");
  const [newVehicleMake, setNewVehicleMake] = React.useState("");
  const [newVehicleModel, setNewVehicleModel] = React.useState("");
  const [newVehicleYear, setNewVehicleYear] = React.useState("");
  const [newVehicleMileage, setNewVehicleMileage] = React.useState("");

  const customerVehicles = (customer as any)?.vehicle || [];

  React.useEffect(() => {
    if (customer) {
      setEditName(customer.name);
      setEditPhone(customer.phone);
      setEditEmail(customer.email);
      setEditAddress(customer.address);
    }
  }, [customer]);

  const handleSaveEdit = async () => {
    if (!customer) return;
    if (!editName || editName.trim().length < 2) {
      setError("Customer Name must be at least 2 characters");
      return;
    }

    const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
    if (!phoneRegex.test(editPhone)) {
      setError("Please enter a valid phone number");
      return;
    }

    if (editEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editEmail)) {
        setError("Please enter a valid email address");
        return;
      }
    }

    setIsSaving(true);
    setError(null);

    try {
      if (!customer) throw new Error("Customer reference missing");
      const { error } = await supabase
        .from("customer")
        .update({
          name: editName,
          phone: editPhone,
          email: editEmail || null,
          address: editAddress || null,
        })
        .eq("id", customer.id);

      if (error) throw error;

      setEditMode(false);
      window.location.reload();
    } catch (err: any) {
      console.error("Error updating customer:", err);
      setError(err.message || "Failed to update customer");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customer) return;

    setIsSaving(true);
    setError(null);

    try {
      const { error } = await supabase
        .from("customer")
        .delete()
        .eq("id", customer.id);

      if (error) throw error;

      setShowDeleteAlert(false);
      onOpenChange(false);
      window.location.reload();
    } catch (err: any) {
      console.error("Error deleting customer:", err);
      setError(err.message || "Failed to delete customer");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddVehicle = async () => {
    if (!customer) return;
    if (!newVehicleRegNumber || newVehicleRegNumber.trim().length < 3) {
      setError("Registration Number is required (min 3 chars)");
      return;
    }

    if (!newVehicleMake || !newVehicleModel) {
      setError("Make and Model are required");
      return;
    }

    const year = parseInt(newVehicleYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1900 || year > currentYear + 1) {
      setError(`Please enter a valid year (1900-${currentYear + 1})`);
      return;
    }

    const mileage = parseInt(newVehicleMileage);
    if (newVehicleMileage && (isNaN(mileage) || mileage < 0)) {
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
        customer_id: customer.id,
        reg_number: newVehicleRegNumber.toUpperCase(),
        make: newVehicleMake,
        model: newVehicleModel,
        year: parseInt(newVehicleYear),
        current_mileage: newVehicleMileage ? parseInt(newVehicleMileage) : 0,
      });

      if (error) throw error;

      // Reset form
      setNewVehicleRegNumber("");
      setNewVehicleMake("");
      setNewVehicleModel("");
      setNewVehicleYear("");
      setNewVehicleMileage("");
      setShowAddVehicle(false);
      window.location.reload();
    } catch (err: any) {
      console.error("Error adding vehicle:", err);
      setError(err.message || "Failed to add vehicle");
    } finally {
      setIsSaving(false);
    }
  };

  if (!customer) return null;

  // Helper to get jobs for a vehicle from nested data
  const getVehicleJobs = (vehicle: any) => vehicle.job || [];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-foreground">
                  {customer.name}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Manage customer details and vehicles
                </DialogDescription>
              </div>
              <div className="flex gap-2 pr-8">
                {editMode
                  ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditMode(false)}
                        className="border-border text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSaveEdit}
                        disabled={isSaving}
                        className="bg-primary text-primary-foreground min-w-[80px]"
                      >
                        {isSaving
                          ? <Loader2 className="h-4 w-4 animate-spin" />
                          : (
                            <>
                              <Check className="h-4 w-4 mr-1" />
                              Save
                            </>
                          )}
                      </Button>
                    </>
                  )
                  : (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditMode(true)}
                        className="border-border text-foreground"
                      >
                        <Edit2 className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setShowDeleteAlert(true)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Customer Details */}
            <div className="space-y-4">
              <h3 className="font-semibold text-foreground">
                Customer Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-foreground text-sm">
                    Name *
                  </Label>
                  {editMode
                    ? (
                      <Input
                        id="name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-input border-border text-foreground"
                      />
                    )
                    : <p className="text-foreground">{customer.name}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-foreground text-sm">
                    Phone *
                  </Label>
                  {editMode
                    ? (
                      <Input
                        id="phone"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="bg-input border-border text-foreground"
                      />
                    )
                    : <p className="text-foreground">{customer.phone}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground text-sm">
                    Email *
                  </Label>
                  {editMode
                    ? (
                      <Input
                        id="email"
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="bg-input border-border text-foreground"
                      />
                    )
                    : <p className="text-foreground break-words">{customer.email}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-foreground text-sm">
                    Address
                  </Label>
                  {editMode
                    ? (
                      <Input
                        id="address"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="bg-input border-border text-foreground"
                      />
                    )
                    : (
                      <p className="text-foreground text-sm break-words">
                        {customer.address}
                      </p>
                    )}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
                {error}
              </div>
            )}

            {/* Vehicles Section */}
            <div className="space-y-4 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Vehicles</h3>
                {!editMode && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAddVehicle(!showAddVehicle)}
                    className="border-primary text-primary hover:bg-primary/10"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Vehicle
                  </Button>
                )}
              </div>

              {/* Add Vehicle Form */}
              {showAddVehicle && (
                <Card className="bg-muted/30 border-border p-4">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label
                        htmlFor="new-reg"
                        className="text-foreground text-sm"
                      >
                        Registration Number *
                      </Label>
                      <Input
                        id="new-reg"
                        placeholder="ABC-1234"
                        value={newVehicleRegNumber}
                        onChange={(e) => setNewVehicleRegNumber(e.target.value)}
                        className="bg-input border-border text-foreground"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label
                          htmlFor="new-make"
                          className="text-foreground text-sm"
                        >
                          Make *
                        </Label>
                        <Input
                          id="new-make"
                          placeholder="Toyota"
                          value={newVehicleMake}
                          onChange={(e) => setNewVehicleMake(e.target.value)}
                          className="bg-input border-border text-foreground"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="new-model"
                          className="text-foreground text-sm"
                        >
                          Model *
                        </Label>
                        <Input
                          id="new-model"
                          placeholder="Camry"
                          value={newVehicleModel}
                          onChange={(e) => setNewVehicleModel(e.target.value)}
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label
                          htmlFor="new-year"
                          className="text-foreground text-sm"
                        >
                          Year *
                        </Label>
                        <Input
                          id="new-year"
                          type="number"
                          placeholder="2020"
                          value={newVehicleYear}
                          onChange={(e) => setNewVehicleYear(e.target.value)}
                          className="bg-input border-border text-foreground"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="new-mileage"
                          className="text-foreground text-sm"
                        >
                          Initial Mileage
                        </Label>
                        <Input
                          id="new-mileage"
                          type="number"
                          placeholder="0"
                          value={newVehicleMileage}
                          onChange={(e) => setNewVehicleMileage(e.target.value)}
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowAddVehicle(false)}
                        className="border-border text-foreground"
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleAddVehicle}
                        disabled={isSaving}
                        className="bg-primary text-primary-foreground min-w-[80px]"
                      >
                        {isSaving
                          ? <Loader2 className="h-4 w-4 animate-spin" />
                          : "Add Vehicle"}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}

              {/* Vehicles List */}
              {customerVehicles.length > 0
                ? (
                  <div className="space-y-2">
                    {customerVehicles.map((vehicle: any) => {
                      const vehicleJobs = getVehicleJobs(vehicle);
                      const activeJobs = vehicleJobs.filter(
                        (j: any) =>
                          j.status !== "COMPLETED" && j.status !== "DELIVERED",
                      ).length;

                      return (
                        <Card
                          key={vehicle.id}
                          className="bg-muted/30 border-border p-3"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-foreground">
                                  {vehicle.year} {vehicle.make} {vehicle.model}
                                </p>
                                <Badge
                                  variant="outline"
                                  className="text-xs font-mono"
                                >
                                  {vehicle.reg_number}
                                </Badge>
                                {activeJobs > 0 && (
                                  <Badge className="bg-chart-2/20 text-chart-2 border-chart-2/30 text-xs">
                                    {activeJobs} active
                                  </Badge>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground space-y-1">
                                <p>
                                  Mileage:{" "}
                                  {vehicle.current_mileage?.toLocaleString() ||
                                    "0"} km
                                </p>
                                {vehicle.last_service_date && (
                                  <p>
                                    Last Service:{" "}
                                    {new Date(vehicle.last_service_date)
                                      .toLocaleDateString()}
                                  </p>
                                )}
                                <p>Total Jobs: {vehicleJobs.length}</p>
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )
                : (
                  <p className="text-sm text-muted-foreground italic">
                    No vehicles added yet. Add one to get started.
                  </p>
                )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Delete Customer?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This will delete {customer.name}{" "}
              and all associated vehicles and jobs. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel className="border-border text-foreground">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCustomer}
              disabled={isSaving}
              className="bg-destructive text-destructive-foreground min-w-[80px]"
            >
              {isSaving
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : "Delete"}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
