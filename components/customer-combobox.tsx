"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Plus, Search, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { Customer } from "@/lib/data"
import { customers, searchCustomers } from "@/lib/data"

interface CustomerComboboxProps {
  value: string
  onSelect: (customerId: string) => void
  onCreateNew: () => void
}

export function CustomerCombobox({ value, onSelect, onCreateNew }: CustomerComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")

  const filteredCustomers = searchQuery
    ? searchCustomers(searchQuery)
    : customers

  const selectedCustomer = customers.find((c) => c.id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-input border-border text-left font-normal"
        >
          {selectedCustomer ? (
            <div className="flex items-center gap-2 truncate">
              <User className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{selectedCustomer.name}</span>
              <span className="text-muted-foreground text-xs truncate">
                {selectedCustomer.phone}
              </span>
            </div>
          ) : (
            <span className="text-muted-foreground">Search customer by name or phone...</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-popover border-border" align="start">
        <Command className="bg-transparent">
          <div className="flex items-center border-b border-border px-3">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <CommandInput
              placeholder="Type name or phone..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="border-0 focus:ring-0"
            />
          </div>
          <CommandList>
            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
              No customer found.
            </CommandEmpty>
            <CommandGroup>
              {filteredCustomers.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={`${customer.name} ${customer.phone}`}
                  onSelect={() => {
                    onSelect(customer.id)
                    setOpen(false)
                    setSearchQuery("")
                  }}
                  className="cursor-pointer"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === customer.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium">{customer.name}</span>
                    <span className="text-xs text-muted-foreground">{customer.phone}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator className="bg-border" />
            <CommandGroup>
              <CommandItem
                onSelect={() => {
                  onCreateNew()
                  setOpen(false)
                  setSearchQuery("")
                }}
                className="cursor-pointer text-primary"
              >
                <Plus className="mr-2 h-4 w-4" />
                <span className="font-medium">New Customer</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
