"use client"

import React from "react"
import { useState } from "react"
import { Plus, Car, User, FileText, Phone, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CustomerCombobox } from "@/components/customer-combobox"
import { vehicles, getVehiclesByCustomerId } from "@/lib/data"

type FormMode = "select" | "new-customer"

export function AddJobModal() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<FormMode>("select")
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedVehicle, setSelectedVehicle] = useState("")

  // New customer form fields
  const [newCustomerName, setNewCustomerName] = useState("")
  const [newCustomerPhone, setNewCustomerPhone] = useState("")
  const [newVehicleReg, setNewVehicleReg] = useState("")
  const [newVehicleMake, setNewVehicleMake] = useState("")
  const [newVehicleModel, setNewVehicleModel] = useState("")
  const [newVehicleYear, setNewVehicleYear] = useState("")

  // Job fields
  const [complaint, setComplaint] = useState("")
  const [scheduledDate, setScheduledDate] = useState("")
  const [mileageIn, setMileageIn] = useState("")

  const customerVehicles = selectedCustomer
    ? getVehiclesByCustomerId(selectedCustomer)
    : []

  const resetForm = () => {
    setMode("select")
    setSelectedCustomer("")
    setSelectedVehicle("")
    setNewCustomerName("")
    setNewCustomerPhone("")
    setNewVehicleReg("")
    setNewVehicleMake("")
    setNewVehicleModel("")
    setNewVehicleYear("")
    setComplaint("")
    setScheduledDate("")
    setMileageIn("")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // In a real app, this would submit to the database
    console.log("Submitting job:", {
      mode,
      selectedCustomer,
      selectedVehicle,
      newCustomerName,
      newCustomerPhone,
      newVehicleReg,
      newVehicleMake,
      newVehicleModel,
      newVehicleYear,
      complaint,
      scheduledDate,
      mileageIn,
    })
    setOpen(false)
    resetForm()
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      resetForm()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add New Job
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] bg-card border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-card-foreground">
            {mode === "new-customer" ? "New Customer & Vehicle" : "Create New Job"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {mode === "new-customer"
              ? "Enter new customer and vehicle details."
              : "Add a new service job to the workshop queue."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {mode === "select" ? (
            <>
              {/* Customer Selection with Combobox */}
              <div className="space-y-2">
                <Label className="text-card-foreground flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Customer
                </Label>
                <CustomerCombobox
                  value={selectedCustomer}
                  onSelect={(id) => {
                    setSelectedCustomer(id)
                    setSelectedVehicle("")
                  }}
                  onCreateNew={() => setMode("new-customer")}
                />
              </div>

              {/* Vehicle Selection */}
              {selectedCustomer && (
                <div className="space-y-2">
                  <Label className="text-card-foreground flex items-center gap-2">
                    <Car className="h-4 w-4" />
                    Vehicle
                  </Label>
                  <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue placeholder="Select a vehicle" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border">
                      {customerVehicles.map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id}>
                          {vehicle.year} {vehicle.make} {vehicle.model} ({vehicle.reg_number})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Back button */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setMode("select")}
                className="text-muted-foreground hover:text-foreground -ml-2"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to customer search
              </Button>

              {/* New Customer Info */}
              <div className="space-y-4 p-4 rounded-lg bg-secondary/50 border border-border">
                <h4 className="text-sm font-semibold text-card-foreground flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Customer Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-card-foreground text-sm">Name</Label>
                    <Input
                      placeholder="Full name"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      className="bg-input border-border"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-card-foreground text-sm flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      Phone
                    </Label>
                    <Input
                      placeholder="(555) 123-4567"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      className="bg-input border-border"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* New Vehicle Info */}
              <div className="space-y-4 p-4 rounded-lg bg-secondary/50 border border-border">
                <h4 className="text-sm font-semibold text-card-foreground flex items-center gap-2">
                  <Car className="h-4 w-4 text-primary" />
                  Vehicle Details
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-card-foreground text-sm">Reg Number</Label>
                    <Input
                      placeholder="ABC-1234"
                      value={newVehicleReg}
                      onChange={(e) => setNewVehicleReg(e.target.value)}
                      className="bg-input border-border font-mono"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-card-foreground text-sm">Year</Label>
                    <Input
                      placeholder="2024"
                      type="number"
                      value={newVehicleYear}
                      onChange={(e) => setNewVehicleYear(e.target.value)}
                      className="bg-input border-border"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-card-foreground text-sm">Make</Label>
                    <Input
                      placeholder="Toyota"
                      value={newVehicleMake}
                      onChange={(e) => setNewVehicleMake(e.target.value)}
                      className="bg-input border-border"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-card-foreground text-sm">Model</Label>
                    <Input
                      placeholder="Camry"
                      value={newVehicleModel}
                      onChange={(e) => setNewVehicleModel(e.target.value)}
                      className="bg-input border-border"
                      required
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Common Job Fields - Always visible */}
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label className="text-card-foreground flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Customer Complaint
              </Label>
              <Textarea
                placeholder="Describe the issue or service requested..."
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                className="bg-input border-border min-h-[100px]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-card-foreground">Scheduled Date</Label>
                <Input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="bg-input border-border"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-card-foreground">Mileage In</Label>
                <Input
                  type="number"
                  placeholder="45000"
                  value={mileageIn}
                  onChange={(e) => setMileageIn(e.target.value)}
                  className="bg-input border-border"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground"
              disabled={
                mode === "select"
                  ? !selectedCustomer || !selectedVehicle || !complaint || !scheduledDate
                  : !newCustomerName ||
                    !newCustomerPhone ||
                    !newVehicleReg ||
                    !newVehicleMake ||
                    !newVehicleModel ||
                    !newVehicleYear ||
                    !complaint ||
                    !scheduledDate
              }
            >
              Create Job
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
