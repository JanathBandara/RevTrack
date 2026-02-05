"use client"

import React, { useState } from "react"
import { Edit2 } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Vehicle, customers, updateVehicleOwner, getCustomerById } from "@/lib/data"

interface UpdateVehicleOwnerModalProps {
  vehicle: Vehicle
  onUpdate?: () => void
}

export function UpdateVehicleOwnerModal({
  vehicle,
  onUpdate,
}: UpdateVehicleOwnerModalProps) {
  const [open, setOpen] = useState(false)
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    vehicle.customer_id
  )

  const currentCustomer = getCustomerById(vehicle.customer_id)
  const selectedCustomer = getCustomerById(selectedCustomerId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedCustomerId === vehicle.customer_id) {
      alert("Please select a different owner")
      return
    }

    // Update the vehicle owner
    updateVehicleOwner(vehicle.id, selectedCustomerId)

    console.log("Vehicle owner updated:", {
      vehicleId: vehicle.id,
      regNumber: vehicle.reg_number,
      oldCustomerId: vehicle.customer_id,
      newCustomerId: selectedCustomerId,
    })

    setOpen(false)
    onUpdate?.()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 bg-transparent"
        >
          <Edit2 className="h-4 w-4" />
          Change Owner
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Vehicle Owner</DialogTitle>
          <DialogDescription>
            Change the current owner of {vehicle.reg_number}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              Vehicle: {vehicle.reg_number}
            </Label>
            <p className="text-sm text-muted-foreground">
              {vehicle.make} {vehicle.model} ({vehicle.year})
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-semibold">Current Owner</Label>
            <div className="bg-muted/30 p-3 rounded-lg border border-border">
              <p className="font-semibold text-sm">{currentCustomer?.name}</p>
              <p className="text-xs text-muted-foreground">
                {currentCustomer?.phone}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="new-owner" className="text-base font-semibold">
              New Owner *
            </Label>
            <Select
              value={selectedCustomerId}
              onValueChange={setSelectedCustomerId}
            >
              <SelectTrigger id="new-owner">
                <SelectValue placeholder="Select new owner" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    <div>
                      <span className="font-medium">{customer.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        ({customer.phone})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedCustomer && selectedCustomerId !== vehicle.customer_id && (
            <div className="space-y-3">
              <Label className="text-sm font-semibold">New Owner Details</Label>
              <div className="bg-primary/5 p-3 rounded-lg border border-primary/20">
                <p className="font-semibold text-sm">{selectedCustomer.name}</p>
                <p className="text-xs text-muted-foreground">
                  {selectedCustomer.email}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedCustomer.phone}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedCustomer.address}
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-primary">
              Update Owner
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
