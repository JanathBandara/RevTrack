"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Car, Clock, DollarSign, Wrench } from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { StatCard } from "@/components/stat-card";
import { UrgentJobsList } from "@/components/urgent-jobs-list";
import {
  getActiveVehiclesCount,
  getPendingRevenue,
  getTodaysJobs,
  jobs,
} from "@/lib/data";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardPage() {
  const todaysJobsCount = getTodaysJobs().length;
  const pendingRevenue = getPendingRevenue();
  const activeVehicles = getActiveVehiclesCount();
  const activeJobsCount = jobs.filter((j) => j.status !== "COMPLETED").length;

  useEffect(() => {
    // Add these two lines
    console.log("DEBUG URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log(
      "DEBUG KEY:",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "Key exists" : "Key missing",
    );

    console.log("Testing Supabase connection...");
    supabase.from("customer").select("*").then(({ data, error }) => {
      if (error) {
        // CHANGE THIS LINE: Use JSON.stringify to see the full error details
        console.error(
          "Supabase Error Details:",
          JSON.stringify(error, null, 2),
        );
        console.error("Error Message:", error.message);
      } else {
        console.log("Supabase Connected! Customers:", data);
      }
    });
  }, []);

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

        {/* Urgent Jobs */}
        <UrgentJobsList />
      </div>
    </WorkshopLayout>
  );
}
