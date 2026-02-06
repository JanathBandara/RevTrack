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

  const handleCreateCustomer = () => {
    if (!customerName || !customerPhone || !customerEmail) {
      alert("Please fill in all required customer fields");
      return;
    }

    // Generate new customer ID
    const id = `cust-${Date.now()}`;
    const newCustomer = {
      id,
      name: customerName,
      phone: customerPhone,
      email: customerEmail,
      address: customerAddress,
    };

    customers.push(newCustomer);
    setNewCustomerId(id);
    setStep("vehicle");
  };

  const handleCreateVehicle = () => {
    if (!vehicleRegNumber || !vehicleMake || !vehicleModel || !vehicleYear) {
      alert("Please fill in all required vehicle fields");
      return;
    }

    // Generate new vehicle ID
    const id = `veh-${Date.now()}`;
    const newVehicle = {
      id,
      customer_id: newCustomerId,
      reg_number: vehicleRegNumber.toUpperCase(),
      make: vehicleMake,
      model: vehicleModel,
      year: parseInt(vehicleYear),
      current_mileage: vehicleMileage ? parseInt(vehicleMileage) : 0,
      last_service_date: null,
    };

    vehicles.push(newVehicle);

    // Reset form and close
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
    setStep("customer");
    setOpen(false);
  };

  const handleClose = () => {
    if (step === "customer") {
      setOpen(false);
    } else {
      setStep("customer");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground">
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card border-border">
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
                  <div className="space-y-2">
                    <Label htmlFor="make" className="text-foreground">
                      Make *
                    </Label>
                    <Input
                      id="make"
                      placeholder="Toyota"
                      value={vehicleMake}
                      onChange={(e) => setVehicleMake(e.target.value)}
                      className="bg-input border-border text-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="model" className="text-foreground">
                      Model *
                    </Label>
                    <Input
                      id="model"
                      placeholder="Camry"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label htmlFor="year" className="text-foreground">
                      Year *
                    </Label>
                    <Input
                      id="year"
                      type="number"
                      placeholder="2020"
                      value={vehicleYear}
                      onChange={(e) => setVehicleYear(e.target.value)}
                      className="bg-input border-border text-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mileage" className="text-foreground">
                      Initial Mileage
                    </Label>
                    <Input
                      id="mileage"
                      type="number"
                      placeholder="0"
                      value={vehicleMileage}
                      onChange={(e) => setVehicleMileage(e.target.value)}
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                </div>
              </>
            )}
        </div>

        <div className="flex gap-2 justify-end pt-4">
          <Button
            variant="outline"
            onClick={handleClose}
            className="border-border text-foreground hover:bg-muted bg-transparent"
          >
            {step === "customer" ? "Cancel" : "Back"}
          </Button>
          <Button
            onClick={step === "customer"
              ? handleCreateCustomer
              : handleCreateVehicle}
            className="bg-primary text-primary-foreground"
          >
            {step === "customer" ? "Next" : "Create Customer & Vehicle"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
