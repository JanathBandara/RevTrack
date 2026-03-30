import { Banknote, Car, Clock, Wrench } from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { StatCard } from "@/components/stat-card";
import { PriorityQueueList } from "@/components/priority-queue-list";

import { formatCurrency, formatNumber } from "@/lib/formatters";
import { createClient, getWorkshopContext } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const context = await getWorkshopContext();

  // Fetch jobs that are NOT completed or delivered
  const { data: rawJobs, error } = await supabase
    .from("job")
    .select(
      "*, vehicle(reg_number, make, model, customer(name)), invoice(total_amount, status)",
    )
    .not("status", "in", '("COMPLETED","DELIVERED","CANCELLED")')
    .order("scheduled_date", { ascending: true });

  if (error) {
    console.error("Error fetching jobs:", error);
  }

  // Map data to flatten customer for compatibility
  const jobs = (rawJobs || []).map((job: any) => ({
    ...job,
    customer: job.vehicle?.customer,
  }));

  // Calculate Stats dynamically from the REAL 'jobs' array
  const todayString = new Date().toISOString().split("T")[0]; // Get "YYYY-MM-DD"

  // A. Today's Appointments (Scheduled for today)
  const todaysAppointmentsCount = jobs.filter((job) =>
    job.scheduled_date && job.scheduled_date.split("T")[0] === todayString
  ).length;

  // B. Ongoing Repairs (Scheduled before today)
  const ongoingRepairsCount = jobs.filter((job) =>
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

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <WorkshopLayout workshopSettings={context?.settings}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-1">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Welcome back. Here&apos;s what&apos;s happening in your workshop today.
            </p>
          </div>
          <div className="text-sm font-medium text-muted-foreground pb-1">
            {formattedDate}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Today's Appointments"
            value={formatNumber(todaysAppointmentsCount)}
            icon={<Clock className="h-5 w-5" />}
          />
          <StatCard
            title="Ongoing Repairs"
            value={formatNumber(ongoingRepairsCount)}
            icon={<Wrench className="h-5 w-5" />}
          />
          <StatCard
            title="Active Jobs"
            value={formatNumber(activeJobsCount)}
            icon={<Car className="h-5 w-5" />}
          />
          <StatCard
            title="Work In Progress"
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
