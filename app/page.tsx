"use client";

import { useActiveJobs } from "@/hooks/useActiveJobs"; // 1. Import our new hook
import { Banknote, Car, Clock, Wrench } from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { StatCard } from "@/components/stat-card";
import { PriorityQueueList } from "@/components/priority-queue-list";

import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  // 2. Fetch Real Data
  const { jobs, loading } = useActiveJobs();

  // 3. Calculate Stats dynamically from the REAL 'jobs' array
  const todayString = new Date().toISOString().split("T")[0]; // Get "YYYY-MM-DD"

  // A. Today's Appointments (Scheduled for today)
  const todaysAppointmentsCount =
    jobs.filter((job) =>
      job.scheduled_date && job.scheduled_date.split("T")[0] === todayString
    ).length;

  // B. Ongoing Repairs (Scheduled before today)
  const ongoingRepairsCount =
    jobs.filter((job) =>
      job.scheduled_date && job.scheduled_date.split("T")[0] < todayString
    ).length;

  // C. Active Jobs
  const activeJobsCount = jobs.length;

  // D. Projected Pipeline (UNPAID invoices)
  const projectedPipeline = jobs.reduce((sum, job) => {
    const inv = job.invoice?.[0];
    if (inv && inv.status === "UNPAID") {
      return sum + (inv.total_amount || 0);
    }
    return sum;
  }, 0);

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
            title="Today's Appointments"
            value={todaysAppointmentsCount}
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            title="Ongoing Repairs"
            value={ongoingRepairsCount}
            icon={<Wrench className="h-5 w-5" />}
          />
          <StatCard
            title="Active Jobs"
            value={activeJobsCount}
            icon={<Car className="h-5 w-5" />}
          />
          <StatCard
            title="Projected Pipeline"
            value={formatCurrency(projectedPipeline)}
            icon={<Banknote className="h-5 w-5" />}
          />
        </div>

        {/* Priority Queue (Longest in Shop) */}
        <PriorityQueueList jobs={jobs} />
      </div>
    </WorkshopLayout>
  );
}
