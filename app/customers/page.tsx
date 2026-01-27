import Link from "next/link"
import { User, Mail, Phone, Car, ArrowRight } from "lucide-react"
import { WorkshopLayout } from "@/components/workshop-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { customers, getVehiclesByCustomerId, jobs } from "@/lib/data"

export default function CustomersPage() {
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
          <Button className="bg-primary text-primary-foreground">
            Add Customer
          </Button>
        </div>

        {/* Customers Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => {
            const customerVehicles = getVehiclesByCustomerId(customer.id)
            const activeJobs = jobs.filter(
              (j) => j.customerId === customer.id && j.status !== "COMPLETED"
            ).length

            return (
              <Card key={customer.id} className="bg-card border-border hover:border-primary/30 transition-colors">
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
                        <Badge variant="outline" className="bg-chart-2/10 text-chart-2 border-chart-2/30 text-xs">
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
                                {vehicle.plateNumber}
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

                    {/* View Button */}
                    <Button variant="ghost" size="sm" className="w-full justify-between mt-2">
                      View Details
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </WorkshopLayout>
  )
}
