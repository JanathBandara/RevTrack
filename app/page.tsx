"use client";

import { useActiveJobs } from "@/hooks/useActiveJobs"; // 1. Import our new hook
import { Car, Clock, DollarSign, Wrench } from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { StatCard } from "@/components/stat-card";
import { UrgentJobsList } from "@/components/urgent-jobs-list";

// Helper function to format money (Sri Lankan Rupee or USD)
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "LKR", // Changed to LKR since you are in Sri Lanka
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardPage() {
  // 2. Fetch Real Data
  const { jobs, loading } = useActiveJobs();

  // 3. Calculate Stats dynamically from the REAL 'jobs' array

  // A. Jobs Due Today
  const today = new Date().toISOString().split("T")[0]; // Get "YYYY-MM-DD"
  const todaysJobsCount =
    jobs.filter((job) =>
      job.scheduled_date && job.scheduled_date.startsWith(today)
    ).length;

  // B. Pending Revenue (Sum of 'total_estimate' if you have that, or just 0 for now)
  // Since we haven't built the "Invoice Sum" logic yet, we'll placeholder this.
  const pendingRevenue = 0;

  // C. Active Vehicles (Unique vehicles currently in the shop)
  const activeVehicles = new Set(jobs.map((j) => j.vehicle_id)).size;

  // D. Active Jobs (Everything not completed)
  // The hook already filters out 'COMPLETED', so this is just the total length.
  const activeJobsCount = jobs.length;

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex items-center justify-center h-screen">
          <p className="text-muted-foreground animate-pulse">
            Loading Workshop Data...
          </p>
        </div>
      </WorkshopLayout>
    );
  }

  return (
    <WorkshopLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome back. Here&apos;s what&apos;s happening in your workshop
            today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Jobs Due Today"
            value={todaysJobsCount}
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            title="Pending Revenue"
            value={formatCurrency(pendingRevenue)}
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatCard
            title="Active Vehicles"
            value={activeVehicles}
            icon={<Car className="h-5 w-5" />}
          />
          <StatCard
            title="Active Jobs"
            value={activeJobsCount}
            icon={<Wrench className="h-5 w-5" />}
          />
        </div>

        {/* Urgent Jobs List - We pass the REAL jobs to this component */}
        {
          /* Note: You might need to update UrgentJobsList to accept props,
            or we can temporarily comment it out if it crashes. */
        }
        <UrgentJobsList jobs={jobs} />

        {/* Temporary List to prove it works */}
        <div className="bg-card border rounded-lg p-4">
          <h3 className="font-semibold mb-4">Active Jobs List</h3>
          {jobs.length === 0
            ? (
              <p className="text-muted-foreground">
                No active jobs found. Add one!
              </p>
            )
            : (
              <ul className="space-y-2">
                {jobs.map((job) => (
                  <li
                    key={job.id}
                    className="p-3 border rounded flex justify-between items-center"
                  >
                    <div>
                      <p className="font-medium">
                        {job.vehicle?.reg_number} - {job.vehicle?.model}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {job.vehicle?.customer?.name}
                      </p>
                    </div>
                    <span className="px-2 py-1 text-xs rounded bg-primary/10 text-primary">
                      {job.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
        </div>
      </div>
    </WorkshopLayout>
  );
}
