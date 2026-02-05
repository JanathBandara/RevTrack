"use client"

import * as React from "react"
import { User, Mail, Phone, Car, Search } from "lucide-react"
import { WorkshopLayout } from "@/components/workshop-layout"
import { AddCustomerModal } from "@/components/add-customer-modal"
import { CustomerDetailsModal } from "@/components/customer-details-modal"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { customers, getVehiclesByCustomerId, jobs } from "@/lib/data"

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCustomer, setSelectedCustomer] = React.useState(null)
  const [detailsOpen, setDetailsOpen] = React.useState(false)

  const filteredCustomers = searchQuery
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.phone.includes(searchQuery) ||
          c.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : customers

  const handleViewDetails = (customer) => {
    setSelectedCustomer(customer)
    setDetailsOpen(true)
  }

  return (
    <WorkshopLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Customers
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your customer database and vehicle records.
            </p>
          </div>
          <AddCustomerModal />
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-input border-border text-foreground"
          />
        </div>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground">
          Showing {filteredCustomers.length} of {customers.length} customers
        </p>

        {/* Customers Grid */}
        {filteredCustomers.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCustomers.map((customer) => {
              const customerVehicles = getVehiclesByCustomerId(customer.id)
              const activeJobs = jobs.filter(
                (j) => j.vehicle_id && customerVehicles.some((v) => v.id === j.vehicle_id) && j.status !== "COMPLETED" && j.status !== "DELIVERED"
              ).length

              return (
                <Card
                  key={customer.id}
                  className="bg-card border-border hover:border-primary/30 transition-colors"
                >
                  <CardContent className="p-5">
                    <div className="space-y-4">
                      {/* Customer Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary">
                            <User className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-card-foreground">{customer.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {customerVehicles.length} {customerVehicles.length === 1 ? "vehicle" : "vehicles"}
                            </p>
                          </div>
                        </div>
                        {activeJobs > 0 && (
                          <Badge
                            variant="outline"
                            className="bg-chart-2/10 text-chart-2 border-chart-2/30 text-xs"
                          >
                            {activeJobs} active
                          </Badge>
                        )}
                      </div>

                      {/* Contact Info */}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Mail className="h-3.5 w-3.5" />
                          <span className="truncate">{customer.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-3.5 w-3.5" />
                          <span>{customer.phone}</span>
                        </div>
                      </div>

                      {/* Vehicles */}
                      {customerVehicles.length > 0 && (
                        <div className="pt-2 border-t border-border">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                            Vehicles
                          </p>
                          <div className="space-y-1">
                            {customerVehicles.slice(0, 2).map((vehicle) => (
                              <div
                                key={vehicle.id}
                                className="flex items-center gap-2 text-xs text-card-foreground"
                              >
                                <Car className="h-3 w-3 text-muted-foreground" />
                                <span>
                                  {vehicle.year} {vehicle.make} {vehicle.model}
                                </span>
                                <span className="text-muted-foreground font-mono">
                                  {vehicle.reg_number}
                                </span>
                              </div>
                            ))}
                            {customerVehicles.length > 2 && (
                              <p className="text-xs text-muted-foreground">
                                +{customerVehicles.length - 2} more
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* View Details Button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(customer)}
                        className="w-full justify-start text-primary hover:bg-primary/10 mt-2"
                      >
                        View Details →
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No customers found matching your search.</p>
          </div>
        )}
      </div>

      {/* Customer Details Modal */}
      <CustomerDetailsModal
        customer={selectedCustomer}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </WorkshopLayout>
  )
}
