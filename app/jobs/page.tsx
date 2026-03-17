"use client";

import { useState } from "react";
import { Filter, LayoutGrid, List } from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { JobCard } from "@/components/job-card";
import { AddJobModal } from "@/components/add-job-modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type JobStatus } from "@/lib/data";
import { useAllJobs } from "@/hooks/useAllJobs";

const statusColumns: { status: JobStatus; label: string; color: string }[] = [
  { status: "PENDING", label: "Pending", color: "bg-chart-3" },
  { status: "IN_PROGRESS", label: "In Progress", color: "bg-chart-2" },
  { status: "WAITING_PARTS", label: "Waiting Parts", color: "bg-chart-4" },
  { status: "COMPLETED", label: "Completed", color: "bg-primary" },
  { status: "DELIVERED", label: "Delivered", color: "bg-chart-5" },
];

export default function JobsPage() {
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const { jobs: allJobs, loading, error } = useAllJobs();

  const getJobsByStatus = (status: JobStatus) => {
    const filteredJobs = allJobs.filter((job) => job.status === status);
    
    // 1. Pending Jobs: Sort by scheduled date (oldest first/soonest first)
    if (status === "PENDING") {
      return [...filteredJobs].sort(
        (a, b) =>
          new Date(a.scheduled_date).getTime() -
          new Date(b.scheduled_date).getTime(),
      );
    }

    // 2. Delivered Jobs: Sort by actual delivery date (newest first)
    if (status === "DELIVERED") {
      return [...filteredJobs]
        .sort((a, b) => {
          const dateA = a.completed_date ? new Date(a.completed_date).getTime() : new Date(a.updated_at).getTime();
          const dateB = b.completed_date ? new Date(b.completed_date).getTime() : new Date(b.updated_at).getTime();
          return dateB - dateA;
        })
        .slice(0, 5);
    }

    // 3. All other statuses (IN_PROGRESS, WAITING_PARTS, COMPLETED): Sort by last update
    return [...filteredJobs].sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
  };

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center">
          Loading Jobs...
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
              Active Jobs
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage and track all workshop service jobs.
            </p>
          </div>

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
                              variant="compact"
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
                  variant="full"
                />
              ))}
          </div>
        )}
      </div>
    </WorkshopLayout>
  );
}
