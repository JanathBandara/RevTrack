"use client";

import React, { useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface VehicleComboboxProps {
  value: string;
  onSelect: (vehicleId: string) => void;
  onNewVehicle?: () => void;
  placeholder?: string;
  vehicles: any[]; // Accept vehicles from parent
}

export function VehicleCombobox({
  value,
  onSelect,
  onNewVehicle,
  placeholder = "Search vehicles by reg number...",
  vehicles,
}: VehicleComboboxProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredVehicles = searchQuery
    ? vehicles.filter((v) =>
      v.reg_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.customer?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    )
    : vehicles;

  const selectedVehicle = vehicles.find((v) => v.id === value);

  const handleSelect = (vehicleId: string) => {
    onSelect(vehicleId);
    setOpen(false);
    setSearchQuery("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-transparent h-auto py-2"
        >
          {selectedVehicle
            ? (
              <span className="flex flex-col items-start text-left">
                <span className="font-semibold uppercase">
                  {selectedVehicle.reg_number} -{" "}
                  {selectedVehicle.customer?.name || "No Owner"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {selectedVehicle.make} {selectedVehicle.model}
                </span>
              </span>
            )
            : <span className="text-muted-foreground">{placeholder}</span>}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Search by reg number, make, model, or owner..."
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
              {filteredVehicles.map((vehicle) => (
                <CommandItem
                  key={vehicle.id}
                  value={vehicle.id}
                  onSelect={() => handleSelect(vehicle.id)}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === vehicle.id ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold uppercase">
                      {vehicle.reg_number} -{" "}
                      {vehicle.customer?.name || "No Owner"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {vehicle.make} {vehicle.model}
                    </span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            {onNewVehicle && filteredVehicles.length === 0 && searchQuery && (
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
  );
}
