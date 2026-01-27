"use client";

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Clock, DollarSign, Car, Wrench } from "lucide-react"
import { WorkshopLayout } from "@/components/workshop-layout"
import { StatCard } from "@/components/stat-card"
import { UrgentJobsList } from "@/components/urgent-jobs-list"
import { getTodaysJobs, getPendingRevenue, getActiveVehiclesCount, jobs } from "@/lib/data"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function DashboardPage() {
  const todaysJobsCount = getTodaysJobs().length
  const pendingRevenue = getPendingRevenue()
  const activeVehicles = getActiveVehiclesCount()
  const activeJobsCount = jobs.filter((j) => j.status !== "COMPLETED").length

  useEffect(() => {
    console.log("Testing Supabase connection...");
    supabase.from('customer').select('*').then(({ data, error }) => {
      if (error) console.error('Supabase Error:', error);
      else console.log('Supabase Connected! Customers:', data);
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
            Welcome back. Here&apos;s what&apos;s happening in your workshop today.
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
  )
}
