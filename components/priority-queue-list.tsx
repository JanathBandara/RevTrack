"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Calendar, Car, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PriorityQueueListProps {
    jobs: any[];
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
        className: "bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30",
    },
    COMPLETED: {
        label: "Completed",
        className: "bg-primary/20 text-primary border-primary/30",
    },
    CANCELLED: {
        label: "Cancelled",
        className: "bg-slate-200 text-slate-700 border-slate-300",
    },
    DELIVERED: {
        label: "Delivered",
        className: "bg-chart-5/20 text-chart-5 border-chart-5/30",
    },
};

function formatDate(dateString: string | null): string {
    if (!dateString) return "No Date";

    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);

    const diffTime = compareDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays === -1) return "Yesterday";
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function PriorityJobCard({ job }: { job: any }) {
    const status = statusConfig[job.status] || statusConfig["PENDING"];
    const dueText = formatDate(job.scheduled_date);

    const isOverdue = job.scheduled_date
        ? new Date(job.scheduled_date) < new Date()
        : false;

    return (
        <Link href={`/jobs/${job.id}`} className="block">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50 border border-border hover:bg-secondary/80 transition-colors">
                <div className="flex items-center justify-center h-10 w-10 rounded-md bg-chart-4/10 text-chart-4 shrink-0">
                    <Clock className="h-5 w-5" />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center flex-1 min-w-0 gap-3 sm:gap-4">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono font-bold text-sm bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                                {job.vehicle?.reg_number}
                            </span>
                            <span className="text-muted-foreground text-[11px] font-mono font-medium">
                                #{job.job_number}
                            </span>
                        </div>
                        <p className="text-sm font-medium text-card-foreground truncate">
                            {job.complaint}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Badge
                            variant="outline"
                            className={cn(
                                "text-[10px] sm:text-xs py-0 sm:py-0.5 px-2 h-5 sm:h-6 font-medium",
                                status.className,
                            )}
                        >
                            {status.label}
                        </Badge>
                        <div
                            className={cn(
                                "flex items-center gap-1 text-[10px] sm:text-xs font-medium px-2 py-0.5 rounded h-5 sm:h-6",
                                isOverdue
                                    ? "bg-destructive/10 text-destructive"
                                    : "bg-chart-3/10 text-chart-3",
                            )}
                        >
                            <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            {dueText}
                        </div>
                    </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
            </div>
        </Link>
    );
}

export function PriorityQueueList({ jobs = [] }: PriorityQueueListProps) {
    const priorityJobs = [...jobs]
        .sort((a, b) => {
            const dateA = new Date(a.scheduled_date || "9999-12-31").getTime();
            const dateB = new Date(b.scheduled_date || "9999-12-31").getTime();
            return dateA - dateB;
        })
        .slice(0, 5);

    return (
        <Card className="bg-card border-border">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold text-card-foreground flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-chart-4" />
                        Priority Queue (Longest in Shop)
                    </CardTitle>
                    <Button variant="ghost" size="sm" asChild>
                        <Link
                            href="/jobs"
                            className="text-xs text-muted-foreground hover:text-foreground"
                        >
                            View All
                            <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {priorityJobs.length === 0
                    ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <p className="text-sm">
                                No cars currently in the queue
                            </p>
                        </div>
                    )
                    : (
                        priorityJobs.map((job) => (
                            <PriorityJobCard key={job.id} job={job} />
                        ))
                    )}
            </CardContent>
        </Card>
    );
}
