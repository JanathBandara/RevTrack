"use client"

import Link from "next/link"
import { Clock, AlertTriangle, Car, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Define simple types for props since we detached from lib/data
interface UrgentJobsListProps {
  jobs: any[]; // We accept the real jobs array here
}

const statusConfig: Record<string, { label: string; className: string }> = {
  PENDING: {
    label: "Pending",
    className: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  },
  WAITING_PARTS: {
    label: "Waiting Parts",
    className: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-primary/20 text-primary border-primary/30",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-chart-5/20 text-chart-5 border-chart-5/30",
  },
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "No Date";
  
  const date = new Date(dateString);
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const compareDate = new Date(date)
  compareDate.setHours(0, 0, 0, 0)

  const diffTime = compareDate.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return "Today"
  if (diffDays === 1) return "Tomorrow"
  if (diffDays === -1) return "Yesterday"
  if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`
  return `In ${diffDays} days`
}

function UrgentJobCard({ job }: { job: any }) {
  // Safe fallback if status is missing or doesn't match config
  const status = statusConfig[job.status] || statusConfig['PENDING']; 
  const dueText = formatDate(job.scheduled_date)
  
  const isOverdue = job.scheduled_date 
    ? new Date(job.scheduled_date) < new Date() 
    : false;

  return (
    <Link href={`/jobs/${job.id}`} className="block">
      <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50 border border-border hover:bg-secondary/80 transition-colors">
        <div className="flex items-center justify-center h-10 w-10 rounded-md bg-chart-4/10 text-chart-4 shrink-0">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-card-foreground truncate">
              {job.complaint.length > 40
                ? `${job.complaint.substring(0, 40)}...`
                : job.complaint}
            </span>
            <Badge variant="outline" className={cn("text-[10px] shrink-0", status.className)}>
              {status.label}
            </Badge>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Car className="h-3 w-3" />
              {job.vehicle?.make} {job.vehicle?.model}
            </span>
            <span className="text-muted-foreground/50">|</span>
            <span className="font-mono">{job.vehicle?.reg_number}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded",
              isOverdue ? "bg-destructive/10 text-destructive" : "bg-chart-3/10 text-chart-3"
            )}
          >
            <Clock className="h-3 w-3" />
            {dueText}
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </Link>
  )
}

export function UrgentJobsList({ jobs = [] }: UrgentJobsListProps) {
  
  // Filter Logic: 
  // 1. Must NOT be Completed or Delivered
  // 2. Sort by date (Oldest/Overdue first)
  // 3. Take top 5
  const urgentJobs = jobs
    .filter(j => j.status !== 'COMPLETED' && j.status !== 'DELIVERED')
    .sort((a, b) => {
      const dateA = new Date(a.scheduled_date || 9999999999999).getTime();
      const dateB = new Date(b.scheduled_date || 9999999999999).getTime();
      return dateA - dateB;
    })
    .slice(0, 5);

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-card-foreground flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-chart-4" />
            Urgent Jobs
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/jobs" className="text-xs text-muted-foreground hover:text-foreground">
              View All
              <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {urgentJobs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">No urgent jobs at the moment</p>
          </div>
        ) : (
          urgentJobs.map((job) => <UrgentJobCard key={job.id} job={job} />)
        )}
      </CardContent>
    </Card>
  )
}