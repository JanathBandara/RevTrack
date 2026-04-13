"use client"

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

import { useState, useMemo, Suspense } from "react";
import { Filter, LayoutGrid, List, CalendarDays, ArrowLeft, Clock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { WorkshopLayout } from "@/components/workshop-layout";
import { JobCard } from "@/components/job-card";
import { AddJobModal } from "@/components/add-job-modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type JobStatus } from "@/lib/data";
import { useAllJobs } from "@/hooks/useAllJobs";
import { useWorkshopSettings } from "@/hooks/useWorkshopSettings";

const statusColumns: { status: JobStatus; label: string; color: string }[] = [
  { status: "PENDING", label: "Pending", color: "bg-chart-3" },
  { status: "IN_PROGRESS", label: "In Progress", color: "bg-chart-2" },
  { status: "WAITING_PARTS", label: "Waiting Parts", color: "bg-chart-4" },
  { status: "COMPLETED", label: "Completed", color: "bg-primary" },
  { status: "DELIVERED", label: "Delivered", color: "bg-chart-5" },
];

function JobsPageContent() {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const { jobs: allJobs, loading, error } = useAllJobs();
  const { settings: workshop } = useWorkshopSettings();

  const filterMonth = searchParams.get("month") ? parseInt(searchParams.get("month")!) : null;
  const filterYear = searchParams.get("year") ? parseInt(searchParams.get("year")!) : null;

  const filteredJobs = useMemo(() => {
    if (filterMonth === null || filterYear === null) return allJobs;

    return allJobs.filter((job) => {
      const inv = (job as any).invoice?.[0];
      const paidAt = inv?.paid_at ? new Date(inv.paid_at) : null;
      const completedAt = job.completed_date ? new Date(job.completed_date) : null;

      const matchesPaid = paidAt && paidAt.getMonth() === filterMonth && paidAt.getFullYear() === filterYear;
      const matchesCompleted = completedAt && completedAt.getMonth() === filterMonth && completedAt.getFullYear() === filterYear;

      return matchesPaid || matchesCompleted;
    });
  }, [allJobs, filterMonth, filterYear]);

  // Returns true if a job is delivered but its invoice is still UNPAID.
  const isJobUnpaidDelivered = (job: (typeof allJobs)[0]) => {
    if (job.status !== "DELIVERED") return false;
    const inv = (job as any).invoice?.[0];
    return inv?.status === "UNPAID";
  };

  const getJobsByStatus = (status: JobStatus) => {
    const jobsForStatus = filteredJobs.filter((job) => job.status === status);

    // 1. Pending Jobs: Sort by scheduled date (soonest first), cap at 5
    if (status === "PENDING") {
      return [...jobsForStatus]
        .sort(
          (a, b) =>
            new Date(a.scheduled_date!).getTime() -
            new Date(b.scheduled_date!).getTime(),
        )
        .slice(0, 5);
    }

    // 2. Delivered Jobs:
    //    - Always show the 5 most recent delivered jobs (paid or unpaid).
    //    - Additionally append any UNPAID delivered jobs that didn't make the top 5,
    //      so the mechanic never misses a payment that needs action.
    if (status === "DELIVERED") {
      const sorted = [...jobsForStatus].sort((a, b) => {
        const da = a.completed_date ? new Date(a.completed_date).getTime() : new Date(a.updated_at).getTime();
        const db = b.completed_date ? new Date(b.completed_date).getTime() : new Date(b.updated_at).getTime();
        return db - da;
      });

      const top5 = sorted.slice(0, 5);
      const top5Ids = new Set(top5.map((j) => j.id));

      // Unpaid jobs outside the top-5 must also be shown.
      const extraUnpaid = sorted
        .slice(5)
        .filter((j) => isJobUnpaidDelivered(j) && !top5Ids.has(j.id));

      // Unpaid extras bubble above the regular top-5 so they're immediately visible.
      return [...extraUnpaid, ...top5];
    }

    // 3. All other statuses: sort by last update
    return [...jobsForStatus].sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
  };

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Clock className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">Loading Jobs...</p>
          </div>
        </div>
      </WorkshopLayout>
    );
  }

  if (error) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center text-red-500">
          Error loading jobs: {error}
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
              {filterMonth !== null ? "Job History" : "Active Jobs"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {filterMonth !== null 
                ? `Showing jobs from ${new Intl.DateTimeFormat("en-US", { month: "long" }).format(new Date(filterYear!, filterMonth))} ${filterYear}`
                : "Manage and track all workshop service jobs."}
            </p>
          </div>

          {filterMonth !== null && (
            <Button variant="outline" size="sm" asChild className="mb-2 sm:mb-0">
              <Link href="/finances" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Finances
              </Link>
            </Button>
          )}

          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex items-center bg-secondary rounded-lg p-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("kanban")}
                className={cn(
                  "h-8 px-3",
                  viewMode === "kanban" && "bg-card shadow-sm",
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("list")}
                className={cn(
                  "h-8 px-3",
                  viewMode === "list" && "bg-card shadow-sm",
                )}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            <AddJobModal />
          </div>
        </div>

        {/* Kanban View */}
        {viewMode === "kanban" && (
          <div className="overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0">
            <div className="flex gap-4 min-w-max lg:min-w-0 lg:grid lg:grid-cols-5">
              {statusColumns.map((column) => {
                const columnJobs = getJobsByStatus(column.status);
                return (
                  <div
                    key={column.status}
                    className="w-64 lg:w-auto flex flex-col bg-muted/30 rounded-lg border border-border"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between p-3 border-b border-border">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn("h-2 w-2 rounded-full", column.color)}
                        />
                        <span className="font-semibold text-sm text-card-foreground">
                          {column.label}
                        </span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {columnJobs.length}
                      </Badge>
                    </div>

                    {/* Column Content */}
                    <div className="flex-1 p-3 space-y-3 max-h-[calc(100vh-280px)] overflow-y-auto">
                      {columnJobs.length === 0
                        ? (
                          <div className="text-center py-8 text-muted-foreground text-sm">
                            No jobs
                          </div>
                        )
                        : (
                          columnJobs.map((job) => (
                            <JobCard
                              key={job.id}
                              job={job}
                              vehicle={job.vehicle as any}
                              customer={(job as any).customer}
                              workshopName={workshop?.shop_name}
                              variant="compact"
                              isUnpaidDelivered={isJobUnpaidDelivered(job)}
                            />
                          ))
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* List View */}
        {viewMode === "list" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {statusColumns
              .flatMap((col) => getJobsByStatus(col.status))
              .map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  vehicle={job.vehicle as any}
                  customer={(job as any).customer}
                  workshopName={workshop?.shop_name}
                  variant="full"
                  isUnpaidDelivered={isJobUnpaidDelivered(job)}
                />
              ))}
          </div>
        )}
      </div>
    </WorkshopLayout>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 md:p-8">
        <div className="flex flex-col items-center gap-4">
          <Clock className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading Jobs...</p>
        </div>
      </div>
    }>
      <JobsPageContent />
    </Suspense>
  );
}
