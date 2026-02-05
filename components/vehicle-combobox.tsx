"use client"

import React, { useState } from "react"
import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Vehicle, searchVehicles, getCustomerById } from "@/lib/data"

interface VehicleComboboxProps {
  value: string
  onSelect: (vehicleId: string) => void
  onNewVehicle?: () => void
  placeholder?: string
}

export function VehicleCombobox({
  value,
  onSelect,
  onNewVehicle,
  placeholder = "Search vehicles by reg number...",
}: VehicleComboboxProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const allVehicles = searchVehicles(searchQuery)
  const selectedVehicle = allVehicles.find((v) => v.id === value)
  const selectedCustomer = selectedVehicle
    ? getCustomerById(selectedVehicle.customer_id)
    : null

  const handleSelect = (vehicleId: string) => {
    onSelect(vehicleId)
    setOpen(false)
    setSearchQuery("")
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-transparent"
        >
          {selectedVehicle ? (
            <span className="flex flex-col items-start gap-0.5">
              <span className="font-semibold">
                {selectedVehicle.reg_number}
              </span>
              <span className="text-xs text-muted-foreground">
                {selectedVehicle.make} {selectedVehicle.model}
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search by reg number, make, or model..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList>
            <CommandEmpty>
              <div className="flex flex-col gap-2 p-2">
                <p className="text-sm text-muted-foreground">
                  No vehicles found.
                </p>
                {onNewVehicle && (
                  <Button
                    onClick={onNewVehicle}
                    variant="outline"
                    className="w-full justify-start text-left bg-transparent"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Vehicle
                  </Button>
                )}
              </div>
            </CommandEmpty>
            <CommandGroup>
              {allVehicles.map((vehicle) => {
                const customer = getCustomerById(vehicle.customer_id)
                return (
                  <CommandItem
                    key={vehicle.id}
                    value={vehicle.id}
                    onSelect={() => handleSelect(vehicle.id)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === vehicle.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold">{vehicle.reg_number}</span>
                      <span className="text-xs text-muted-foreground">
                        {vehicle.make} {vehicle.model} ({vehicle.year})
                        {customer && ` • ${customer.name}`}
                      </span>
                    </div>
                  </CommandItem>
                )
              })}
            </CommandGroup>
            {onNewVehicle && allVehicles.length === 0 && searchQuery && (
              <CommandGroup>
                <CommandItem
                  onSelect={onNewVehicle}
                  className="cursor-pointer bg-primary/5 hover:bg-primary/10"
                >
                  <Plus className="mr-2 h-4 w-4 text-primary" />
                  <span className="text-primary">
                    Add "{searchQuery}" as new vehicle
                  </span>
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
