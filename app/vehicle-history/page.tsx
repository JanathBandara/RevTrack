"use client";

export const dynamic = "force-dynamic";

import { useMemo, useState } from "react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Car, Clock, MapPin, Search } from "lucide-react";
import { useVehicles } from "@/src/hooks/useVehicles";
import { useVehicleJobs } from "@/src/hooks/useVehicleJobs";
import { formatCurrency } from "@/lib/formatters";
import { InspectionPhotoViewer } from "@/components/inspection-photo-viewer";

export default function VehicleHistoryPage() {
  const [searchReg, setSearchReg] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );

  const { vehicles, loading: loadingVehicles } = useVehicles();
  const { jobs: jobHistory, loading: loadingJobs } = useVehicleJobs(
    selectedVehicleId,
  );

  const searchResults = useMemo(() => {
    // Also ensuring 'vehicles' actually exists before trying to filter it
    if (!searchReg.trim() || !vehicles) return [];

    const lowerSearch = searchReg.toLowerCase();

    return vehicles.filter(
      (v) =>
        // Using fallback empty strings so it never tries to lowercase 'null'
        (v.reg_number || "").toLowerCase().includes(lowerSearch) ||
        (v.make || "").toLowerCase().includes(lowerSearch) ||
        (v.model || "").toLowerCase().includes(lowerSearch),
    );
  }, [searchReg, vehicles]);

  const selectedVehicle = selectedVehicleId
    ? vehicles.find((v: any) => v.id === selectedVehicleId) as any
    : null;
  const selectedCustomer = selectedVehicle?.customer || null;

  const handleSelectVehicle = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
  };

  return (
    <WorkshopLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-text-balance">
            Vehicle Repair History
          </h1>
          <p className="text-muted-foreground">
            Search for a vehicle by registration number to view its complete
            repair history.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Search Panel */}
          <div className="space-y-4">
            <Card className="border border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search Vehicle
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="search-reg">Registration Number</Label>
                  <Input
                    id="search-reg"
                    placeholder="e.g., ABC-1234"
                    value={searchReg}
                    onChange={(e) => setSearchReg(e.target.value)}
                    className="bg-input"
                  />
                </div>

                {/* Search Results */}
                {loadingVehicles
                  ? (
                    <div className="py-4 text-center text-sm text-muted-foreground italic">
                      Loading vehicles...
                    </div>
                  )
                  : searchResults.length > 0
                  ? (
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">
                        Found {searchResults.length} vehicle(s)
                      </Label>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {searchResults.map((vehicle: any) => {
                          const isSelected = selectedVehicleId === vehicle.id;
                          return (
                            <Button
                              key={vehicle.id}
                              variant={isSelected ? "default" : "outline"}
                              onClick={() => handleSelectVehicle(vehicle.id)}
                              className="w-full justify-start h-auto py-2 px-3 text-left"
                            >
                              <div className="flex-1">
                                {/* Changed plate_number to reg_number below! */}
                                <div className="font-semibold text-sm text-foreground">
                                  {vehicle.reg_number}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {vehicle.make} {vehicle.model}{" "}
                                  ({vehicle.year})
                                </div>
                                {vehicle.customer && (
                                  <div className="text-xs text-muted-foreground mt-0.5">
                                    Owner: {vehicle.customer.name}
                                  </div>
                                )}
                              </div>
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )
                  : searchReg
                  ? (
                    <div className="flex items-start gap-2 p-3 bg-muted/30 rounded-lg border border-border text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>No vehicles found matching "{searchReg}"</span>
                    </div>
                  )
                  : null}
              </CardContent>
            </Card>
          </div>

          {/* Details Panel */}
          <div className="md:col-span-2 space-y-4">
            {selectedVehicle
              ? (
                <>
                  {/* Vehicle Info Card */}
                  <Card className="border border-border bg-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Car className="h-5 w-5 text-primary" />
                        {selectedVehicle.reg_number}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">
                            Make
                          </p>
                          <p className="font-semibold mt-1">
                            {selectedVehicle.make}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">
                            Model
                          </p>
                          <p className="font-semibold mt-1">
                            {selectedVehicle.model}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">
                            Year
                          </p>
                          <p className="font-semibold mt-1">
                            {selectedVehicle.year}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">
                            Last Recorded Mileage
                          </p>
                          <p className="font-semibold mt-1">
                            {selectedVehicle.current_mileage
                              ?.toLocaleString() || "0"} km
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">
                            Last Service
                          </p>
                          <p className="font-semibold mt-1">
                            {selectedVehicle.last_service_date
                              ? new Date(
                                selectedVehicle.last_service_date,
                              ).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">
                            Total Jobs
                          </p>
                          <p className="font-semibold mt-1">
                            {jobHistory.length}
                          </p>
                        </div>
                      </div>

                      {selectedCustomer && (
                        <div className="pt-4 border-t border-border">
                          <p className="text-xs text-muted-foreground font-medium mb-2">
                            Current Owner
                          </p>
                          <div className="bg-muted/30 rounded-lg p-3">
                            <p className="font-semibold">
                              {selectedCustomer.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {selectedCustomer.phone}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {selectedCustomer.email}
                            </p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Repair History */}
                  <div>
                    <h2 className="text-xl font-bold mb-4">Repair History</h2>
                    {loadingJobs
                      ? (
                        <div className="p-8 text-center text-muted-foreground">
                          <Clock className="h-6 w-6 animate-spin mx-auto mb-2 opacity-50" />
                          <p>Loading repair history...</p>
                        </div>
                      )
                      : jobHistory.length > 0
                      ? (
                        <div className="space-y-3">
                          {jobHistory.map((job: any) => {
                            const invoice = job.invoice?.[0] || job.invoice; // Handle both array and object
                            const statusColors: Record<string, string> = {
                              PENDING: "bg-chart-3",
                              IN_PROGRESS: "bg-chart-2",
                              WAITING_PARTS: "bg-chart-4",
                              COMPLETED: "bg-primary",
                              DELIVERED: "bg-chart-5",
                            };
                            return (
                              <Card
                                key={job.id}
                                className="border border-border bg-card/50"
                              >
                                <CardContent className="pt-6">
                                  <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-4">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                          <h3 className="font-semibold text-foreground">
                                            <span className="text-primary font-mono mr-2">
                                              {job.job_number}
                                            </span>
                                            {job.complaint?.substring(0, 60)}
                                            {job.complaint?.length > 60
                                              ? "..."
                                              : ""}
                                          </h3>
                                          <Badge
                                            className={`${
                                              statusColors[job.status]
                                            } text-xs font-medium`}
                                          >
                                            {job.status}
                                          </Badge>
                                        </div>
                                        {
                                          /* <p className="text-sm text-muted-foreground">
                                          {job.complaint}
                                        </p> */
                                        }
                                      </div>
                                      <InspectionPhotoViewer
                                        photos={job.inspection_photos}
                                        jobNumber={job.job_number}
                                      />
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm pt-3 border-t border-border">
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">
                                          Date
                                        </p>
                                        <p className="font-semibold mt-1">
                                          {job.scheduled_date
                                            ? new Date(
                                              job.scheduled_date,
                                            ).toLocaleDateString()
                                            : "Scheduled"}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">
                                          Mileage In
                                        </p>
                                        <p className="font-semibold mt-1">
                                          {job.mileage_in?.toLocaleString() ||
                                            "0"} km
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">
                                          Amount
                                        </p>
                                        <p className="font-semibold mt-1">
                                          {invoice?.total_amount
                                            ? formatCurrency(
                                              invoice.total_amount,
                                            )
                                            : "N/A"}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-xs text-muted-foreground font-medium">
                                          Invoice Status
                                        </p>
                                        <p className="font-semibold mt-1 text-xs">
                                          {invoice?.status || "No Invoice"}
                                        </p>
                                      </div>
                                    </div>

                                    {job.mechanic_notes && (
                                      <div className="pt-3 border-t border-border">
                                        <p className="text-xs text-muted-foreground font-medium mb-1">
                                          Mechanic Notes
                                        </p>
                                        <p className="text-sm bg-muted/20 p-2 rounded text-foreground">
                                          {job.mechanic_notes}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      )
                      : (
                        <Card className="border border-border bg-card/50">
                          <CardContent className="pt-6 text-center text-muted-foreground">
                            <Car className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <p>No repair history found for this vehicle</p>
                          </CardContent>
                        </Card>
                      )}
                  </div>
                </>
              )
              : (
                <Card className="border border-border bg-card/50">
                  <CardContent className="pt-12 text-center text-muted-foreground">
                    <Search className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="text-lg font-medium">
                      Search for a vehicle to view its history
                    </p>
                    <p className="text-sm mt-2">
                      Enter a registration number in the search box to get
                      started
                    </p>
                  </CardContent>
                </Card>
              )}
          </div>
        </div>
      </div>
    </WorkshopLayout>
  );
}
