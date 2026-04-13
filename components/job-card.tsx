"use client";

import Link from "next/link";
import { Car, Clock, User, Share2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Customer, Job, JobStatus, Vehicle } from "@/lib/data";

const statusConfig: Record<JobStatus, { label: string; className: string }> = {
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
  DELIVERED: {
    label: "Delivered",
    className: "bg-chart-5/20 text-chart-5 border-chart-5/30",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-200 text-slate-700 border-slate-300",
  },
};

interface JobCardProps {
  job: Job;
  vehicle?: Vehicle;
  customer?: Customer;
  variant?: "compact" | "full";
  workshopName?: string | null;
  isUnpaidDelivered?: boolean;
}

function formatDate(date: Date): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);

  const diffTime = compareDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  return `In ${diffDays}d`;
}

export function JobCard(
  { job, vehicle, customer, variant = "full", workshopName, isUnpaidDelivered }: JobCardProps,
) {
  const status = statusConfig[job.status];
  const isOverdue = new Date(job.scheduled_date) < new Date() &&
    job.status !== "COMPLETED" &&
    job.status !== "DELIVERED" &&
    job.status !== "CANCELLED";

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card
        className={cn(
          "border hover:border-primary/30 transition-all cursor-pointer",
          isUnpaidDelivered
            ? "bg-amber-500/10 border-amber-500/50 hover:border-amber-500/70"
            : "bg-secondary/50 border-border hover:bg-secondary/80",
          isOverdue && !isUnpaidDelivered && "border-destructive/30",
        )}
      >
        <CardContent className={cn("p-3", variant === "full" && "p-4")}>
          <div className="space-y-3">
            {/* Header - Complaint excerpt */}
            <h3
              className={cn(
                "font-semibold text-card-foreground line-clamp-2",
                variant === "compact" ? "text-sm" : "text-base",
              )}
            >
              {job.complaint.length > 60
                ? `${job.complaint.substring(0, 60)}...`
                : job.complaint}
            </h3>

            {/* Vehicle Info */}
            {vehicle && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Car className="h-3.5 w-3.5" />
                <span className="font-medium">
                  {vehicle.make} {vehicle.model}
                </span>
                <span className="text-muted-foreground/50">|</span>
                <span className="font-mono">{vehicle.reg_number}</span>
                <span className="text-muted-foreground/50">|</span>
                <span className="font-mono text-primary">
                  {job.job_number}
                </span>
              </div>
            )}

            {/* Customer Name */}
            {customer && variant === "full" && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <User className="h-3.5 w-3.5" />
                <span>{customer.name}</span>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between flex-wrap gap-y-1 pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className={cn("text-[10px] font-medium", status.className)}
                >
                  {status.label}
                </Badge>
                {isUnpaidDelivered && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/40 animate-pulse"
                  >
                    UNPAID
                  </Badge>
                )}
                {["COMPLETED", "DELIVERED"].includes(job.status) && (
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const baseUrl = window.location.origin;
                      const publicLink = `${baseUrl}/public/invoice/${job.id}`;
                      const text = `Hello ${customer?.name || "Customer"}, your ${vehicle?.model || "vehicle"} is ready at ${workshopName || "our workshop"}. You can view and download your invoice here:`;

                      if (navigator.share) {
                        navigator.share({
                          title: `Invoice ${job.job_number}`,
                          text: text,
                          url: publicLink,
                        }).catch(console.error);
                      } else {
                        const fullMessage = `${text} ${publicLink}. Thank you for your business!`;
                        const encodedMessage = encodeURIComponent(fullMessage);
                        window.open(`https://wa.me/?text=${encodedMessage}`, "_blank");
                      }
                    }}
                    className="p-1 rounded-full hover:bg-emerald-500/20 text-emerald-500 transition-colors"
                    title="Share Invoice"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
              <div
                className={cn(
                  "flex items-center gap-1 text-[10px] font-medium shrink-0",
                  isOverdue ? "text-destructive" : "text-muted-foreground",
                )}
              >
                <Clock className="h-3 w-3" />
                {formatDate(job.scheduled_date)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
