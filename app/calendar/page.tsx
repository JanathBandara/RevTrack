export const dynamic = "force-dynamic";

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type JobStatus } from "@/lib/data";
import { useAllJobs } from "@/hooks/useAllJobs";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  JobStatus,
  { label: string; className: string; dotClassName: string; calendarClassName: string }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-chart-3/20 text-chart-3 border-chart-3/30",
    dotClassName: "bg-chart-3",
    calendarClassName: "bg-chart-3/10 text-chart-3",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-chart-2/20 text-chart-2 border-chart-2/30",
    dotClassName: "bg-chart-2",
    calendarClassName: "bg-chart-2/10 text-chart-2",
  },
  WAITING_PARTS: {
    label: "Waiting",
    className: "bg-rose-500/20 text-rose-600 border-rose-500/30",
    dotClassName: "bg-rose-500",
    calendarClassName: "bg-rose-500/10 text-rose-600",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-primary/20 text-primary border-primary/30",
    dotClassName: "bg-primary",
    calendarClassName: "bg-primary/10 text-primary",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-chart-5/20 text-chart-5 border-chart-5/30",
    dotClassName: "bg-chart-5",
    calendarClassName: "bg-chart-5/10 text-chart-5",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-200 text-slate-700 border-slate-300",
    dotClassName: "bg-slate-500",
    calendarClassName: "bg-slate-500/10 text-slate-500",
  },
};

function getMonthData(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDay = firstDay.getDay();

  const days: (Date | null)[] = [];

  // Add empty cells for days before the first of the month
  for (let i = 0; i < startingDay; i++) {
    days.push(null);
  }

  // Add all days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  return days;
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function getLocalISODate(date: Date): string {
  if (!date) return "";
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function CalendarPage() {
  const { jobs, loading, error } = useAllJobs();
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const days = getMonthData(currentYear, currentMonth);
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex h-[calc(100vh-200px)] items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Clock className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">
              Loading Calendar...
            </p>
          </div>
        </div>
      </WorkshopLayout>
    );
  }

  if (error) {
    return (
      <WorkshopLayout>
        <div className="flex h-[calc(100vh-200px)] items-center justify-center text-destructive">
          Error loading calendar: {error}
        </div>
      </WorkshopLayout>
    );
  }

  // Group jobs by date
  const jobsByDate = jobs.reduce(
    (acc, job) => {
      if (!job.scheduled_date) return acc;
      
      let dateKey = "";
      if (typeof job.scheduled_date === "string") {
        dateKey = (job.scheduled_date as string).split("T")[0];
      } else if (job.scheduled_date instanceof Date) {
        dateKey = getLocalISODate(job.scheduled_date);
      } else {
        return acc;
      }
      
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(job);
      return acc;
    },
    {} as Record<string, typeof jobs>,
  );

  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const goToToday = () => {
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
  };

  return (
    <WorkshopLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Calendar
            </h1>
            <p className="text-sm text-muted-foreground">
              View and manage scheduled jobs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="min-w-[160px] text-center font-semibold">
                {formatMonthYear(new Date(currentYear, currentMonth))}
              </span>
              <Button variant="ghost" size="icon" onClick={goToNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 px-1">
          {Object.entries(statusConfig).map(([key, config]) => (
            <div key={key} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-2.5 h-2.5 rounded-full shrink-0",
                  config.dotClassName,
                )}
              />
              <span className="text-xs font-medium text-muted-foreground">
                {config.label}
              </span>
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <Card className="bg-card border-border overflow-hidden">
          <CardContent className="p-0">
            {/* Week day headers */}
            <div className="grid grid-cols-7 border-b border-border">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="p-2 md:p-3 text-center text-xs md:text-sm font-semibold text-muted-foreground bg-muted/30"
                >
                  <span className="hidden sm:inline">{day}</span>
                  <span className="sm:hidden">{day.charAt(0)}</span>
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7">
              {days.map((day, index) => {
                if (!day) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="min-h-[100px] md:min-h-[120px] p-1 md:p-2 border-b border-r border-border bg-muted/10"
                    />
                  );
                }

                const dateKey = getLocalISODate(day);
                const dayJobs = jobsByDate[dateKey] || [];
                const isToday = day.toDateString() === today.toDateString();
                const isCurrentMonth = day.getMonth() === currentMonth;

                return (
                  <div
                    key={dateKey}
                    className={cn(
                      "min-h-[100px] md:min-h-[120px] p-1 md:p-2 border-b border-r border-border flex flex-col",
                      !isCurrentMonth && "bg-muted/10 opacity-50",
                      isToday && "bg-primary/5",
                    )}
                  >
                    <div
                      className={cn(
                        "text-xs md:text-sm font-medium mb-1 w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-full",
                        isToday && "bg-primary text-primary-foreground",
                      )}
                    >
                      {day.getDate()}
                    </div>

                    {/* Job cards */}
                    <div className="flex-1 space-y-1 overflow-y-auto">
                      {dayJobs.slice(0, 3).map((job) => {
                        const jobStatus = statusConfig[job.status];
                        return (
                          <Link key={job.id} href={`/jobs/${job.id}`}>
                            <div
                              className={cn(
                                "text-[10px] md:text-xs p-1 md:p-1.5 rounded truncate cursor-pointer transition-all hover:scale-[1.02]",
                                jobStatus.calendarClassName,
                              )}
                              title={`Job ${job.job_number}: ${job.vehicle?.make} ${job.vehicle?.model} - ${job.complaint}`}
                            >
                              <div className="font-medium truncate hidden sm:block">
                                {job.vehicle?.reg_number}
                              </div>
                              <div className="font-medium truncate sm:hidden">
                                {job.vehicle?.reg_number?.split("-")[0]}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                      {dayJobs.length > 3 && (
                        <div className="text-[10px] md:text-xs text-muted-foreground text-center">
                          +{dayJobs.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Today's Schedule Detail */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-card-foreground flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 text-primary" />
              Today's Schedule
              <Badge variant="secondary" className="ml-2 text-xs">
                {jobsByDate[getLocalISODate(today)]?.length || 0}
                {" "}
                jobs
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const todayJobs = jobsByDate[getLocalISODate(today)] ||
                [];
              if (todayJobs.length === 0) {
                return (
                  <p className="text-sm text-muted-foreground/50 italic">
                    No jobs scheduled for today.
                  </p>
                );
              }
              return (
                <div className="space-y-2">
                  {todayJobs.map((job) => {
                    const jobStatus = statusConfig[job.status] || {
                      label: job.status || "Unknown",
                      className: "bg-muted text-muted-foreground",
                    };
                    return (
                      <Link key={job.id} href={`/jobs/${job.id}`}>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border hover:bg-secondary/70 transition-colors cursor-pointer">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center h-8 w-8 rounded bg-muted">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="font-medium text-sm text-card-foreground">
                                {job.vehicle?.year} {job.vehicle?.make}{" "}
                                {job.vehicle?.model}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Car className="h-3 w-3" />
                                <span className="font-mono">
                                  {job.vehicle?.reg_number}
                                </span>
                                <span className="text-muted-foreground/50">
                                  |
                                </span>
                                <span>{job.customer?.name}</span>
                              </div>
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn("text-[10px]", jobStatus.className)}
                          >
                            {jobStatus.label}
                          </Badge>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              );
            })()}
          </CardContent>
        </Card>
      </div>
    </WorkshopLayout>
  );
}
