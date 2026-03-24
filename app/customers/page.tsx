"use client";

export const dynamic = "force-dynamic";

import * as React from "react";
import {
  Car,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Search,
  User,
} from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { AddCustomerModal } from "@/components/add-customer-modal";
import { CustomerDetailsModal } from "@/components/customer-details-modal";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomers } from "@/hooks/useCustomers";
import { cn } from "@/lib/utils";

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedCustomer, setSelectedCustomer] = React.useState<any>(null);
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const ITEMS_PER_PAGE = 6;

  // 1. Use the Real Data Hook
  const { customers, loading } = useCustomers();

  // 2. Filter Logic (Client-side is fine for < 1000 customers)
  const filteredCustomers = searchQuery
    ? customers.filter(
      (c: any) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery) ||
        (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase())),
    )
    : customers;

  // 3. Pagination Logic
  const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);
  const displayedCustomers = filteredCustomers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // Reset to first page when search query changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleViewDetails = (customer: any) => {
    setSelectedCustomer(customer);
    setDetailsOpen(true);
  };

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center">
          Loading Customers...
        </div>
      </WorkshopLayout>
    );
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
          {/* Refresh page after adding to see new customer */}
          <AddCustomerModal onCustomerAdded={() => window.location.reload()} />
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
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {displayedCustomers.length} of {filteredCustomers.length}
            {" "}
            customers
            {searchQuery && ` (filtered from ${customers.length})`}
          </p>
          {totalPages > 1 && (
            <p className="text-sm text-muted-foreground font-medium">
              Page {currentPage} of {totalPages}
            </p>
          )}
        </div>

        {/* Customers Grid */}
        {displayedCustomers.length > 0
          ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {displayedCustomers.map((customer) => {
                const customerVehicles = customer.vehicle || [];

                // OLD BROKEN LOGIC:
                // const activeJobs = (customer.job || []).filter(...)

                // NEW WORKING LOGIC:
                // Loop through every vehicle, check its jobs, and sum them up.
                const activeJobs = customerVehicles.reduce((total, veh) => {
                  const vehicleJobs = veh.job || [];
                  const activeCount = vehicleJobs.filter(
                    (j) => j.status !== "COMPLETED" && j.status !== "DELIVERED",
                  ).length;
                  return total + activeCount;
                }, 0);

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
                              <h3 className="font-semibold text-card-foreground">
                                {customer.name}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {customerVehicles.length}{" "}
                                {customerVehicles.length === 1
                                  ? "vehicle"
                                  : "vehicles"}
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
                            <span className="truncate">
                              {customer.email || "No Email"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" />
                            <span>{customer.phone}</span>
                          </div>
                        </div>

                        {/* Vehicles Preview */}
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
                                    {vehicle.year} {vehicle.make}{" "}
                                    {vehicle.model}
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
                );
              })}
            </div>
          )
          : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No customers found matching your search.
              </p>
            </div>
          )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="gap-1 border-border bg-card hover:bg-muted"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((
                page,
              ) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "h-8 w-8 p-0",
                    currentPage === page
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {page}
                </Button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="gap-1 border-border bg-card hover:bg-muted"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Re-enable this when you have the component ready */}
      <CustomerDetailsModal
        customer={selectedCustomer}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </WorkshopLayout>
  );
}
