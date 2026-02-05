"use client"

import React from "react"
import { useState } from "react"
import { Plus, Car, FileText, Phone, ArrowLeft } from "lucide-react"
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
import { VehicleCombobox } from "@/components/vehicle-combobox"
import {
  vehicles,
  getVehicleById,
  getCustomerById,
  customers,
} from "@/lib/data"

type FormMode = "vehicle-select" | "new-vehicle"

export function AddJobModal() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<FormMode>("vehicle-select")
  const [selectedVehicleId, setSelectedVehicleId] = useState("")

  // New vehicle form fields
  const [newVehicleReg, setNewVehicleReg] = useState("")
  const [newVehicleMake, setNewVehicleMake] = useState("")
  const [newVehicleModel, setNewVehicleModel] = useState("")
  const [newVehicleYear, setNewVehicleYear] = useState("")
  const [ownerCustomerId, setOwnerCustomerId] = useState("")

  // Job fields
  const [complaint, setComplaint] = useState("")
  const [scheduledDate, setScheduledDate] = useState("")
  const [mileageIn, setMileageIn] = useState("")

  const selectedVehicle = selectedVehicleId
    ? getVehicleById(selectedVehicleId)
    : null
  const selectedCustomer = selectedVehicle
    ? getCustomerById(selectedVehicle.customer_id)
    : null

  const resetForm = () => {
    setMode("vehicle-select")
    setSelectedVehicleId("")
    setNewVehicleReg("")
    setNewVehicleMake("")
    setNewVehicleModel("")
    setNewVehicleYear("")
    setOwnerCustomerId("")
    setComplaint("")
    setScheduledDate("")
    setMileageIn("")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (mode === "vehicle-select" && !selectedVehicleId) {
      alert("Please select a vehicle")
      return
    }

    if (mode === "new-vehicle") {
      if (!newVehicleReg || !newVehicleMake || !newVehicleModel || !ownerCustomerId) {
        alert("Please fill in all required vehicle fields")
        return
      }
    }

    if (!complaint || !scheduledDate) {
      alert("Please fill in complaint and scheduled date")
      return
    }

    // In a real app, this would submit to the database
    console.log("Submitting job:", {
      mode,
      selectedVehicleId,
      newVehicleReg,
      newVehicleMake,
      newVehicleModel,
      newVehicleYear,
      ownerCustomerId,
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
          {mode === "vehicle-select" ? (
            <>
              {/* Vehicle Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">
                  Select Vehicle
                </Label>
                <VehicleCombobox
                  value={selectedVehicleId}
                  onSelect={setSelectedVehicleId}
                  onNewVehicle={() => setMode("new-vehicle")}
                />

                {selectedVehicle && (
                  <div className="mt-4 p-4 bg-muted rounded-lg border border-border">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-muted-foreground">
                          Registration:
                        </span>
                        <p className="font-semibold">
                          {selectedVehicle.reg_number}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Model:</span>
                        <p className="font-semibold">
                          {selectedVehicle.make} {selectedVehicle.model}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Year:</span>
                        <p className="font-semibold">
                          {selectedVehicle.year}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Current Mileage:
                        </span>
                        <p className="font-semibold">
                          {selectedVehicle.current_mileage.toLocaleString()} km
                        </p>
                      </div>
                      {selectedCustomer && (
                        <>
                          <div>
                            <span className="text-muted-foreground">
                              Owner:
                            </span>
                            <p className="font-semibold">
                              {selectedCustomer.name}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              Phone:
                            </span>
                            <p className="font-semibold">
                              {selectedCustomer.phone}
                            </p>
                          </div>
                        </>
                      )}
                      {selectedVehicle.last_service_date && (
                        <div>
                          <span className="text-muted-foreground">
                            Last Service:
                          </span>
                          <p className="font-semibold">
                            {new Date(
                              selectedVehicle.last_service_date
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      )}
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
                />
              </div>

              {/* Mileage (Optional) */}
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
                  placeholder="Leave blank to use current vehicle mileage"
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
                />
              </div>
            </>
          ) : (
            <>
              {/* New Vehicle Form */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setMode("vehicle-select")}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                  <h3 className="font-semibold">Add New Vehicle</h3>
                </div>

                {/* Vehicle Info */}
                <div className="space-y-3">
                  <Label htmlFor="reg-number" className="font-semibold">
                    Registration Number *
                  </Label>
                  <Input
                    id="reg-number"
                    placeholder="e.g., ABC-1234"
                    value={newVehicleReg}
                    onChange={(e) => setNewVehicleReg(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-3">
                    <Label htmlFor="make" className="font-semibold">
                      Make *
                    </Label>
                    <Input
                      id="make"
                      placeholder="e.g., Toyota"
                      value={newVehicleMake}
                      onChange={(e) => setNewVehicleMake(e.target.value)}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="model" className="font-semibold">
                      Model *
                    </Label>
                    <Input
                      id="model"
                      placeholder="e.g., Camry"
                      value={newVehicleModel}
                      onChange={(e) => setNewVehicleModel(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="year" className="font-semibold">
                    Year
                  </Label>
                  <Input
                    id="year"
                    type="number"
                    placeholder="e.g., 2020"
                    value={newVehicleYear}
                    onChange={(e) => setNewVehicleYear(e.target.value)}
                  />
                </div>

                {/* Owner Selection */}
                <div className="space-y-3">
                  <Label htmlFor="owner" className="font-semibold">
                    Vehicle Owner *
                  </Label>
                  <Select value={ownerCustomerId} onValueChange={setOwnerCustomerId}>
                    <SelectTrigger id="owner">
                      <SelectValue placeholder="Select owner" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} ({customer.phone})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Job Details (same as above) */}
                <div className="space-y-3 pt-4">
                  <Label
                    htmlFor="complaint-new"
                    className="text-base font-semibold"
                  >
                    Complaint / Description *
                  </Label>
                  <Textarea
                    id="complaint-new"
                    placeholder="Describe the customer's complaint and work to be done"
                    value={complaint}
                    onChange={(e) => setComplaint(e.target.value)}
                    className="resize-none"
                    rows={3}
                  />
                </div>

                <div className="space-y-3">
                  <Label
                    htmlFor="scheduled-date-new"
                    className="text-base font-semibold"
                  >
                    Scheduled Date *
                  </Label>
                  <Input
                    id="scheduled-date-new"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-primary">
              Create Job
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
