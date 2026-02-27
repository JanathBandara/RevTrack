"use client";

import { Banknote, Package, TrendingUp, Wrench } from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { calculateInvoiceTotal, getJobsWithDetails } from "@/lib/data";

const statusConfig = {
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
};

import { formatCurrency } from "@/lib/formatters";

export default function FinancesPage() {
  // Get all jobs with their related data
  const jobsWithDetails = getJobsWithDetails();

  // Calculate totals
  const completedJobs = jobsWithDetails.filter(
    (j) => j.status === "COMPLETED" || j.status === "DELIVERED",
  );
  const pendingJobs = jobsWithDetails.filter(
    (j) => j.status !== "COMPLETED" && j.status !== "DELIVERED",
  );

  const completedRevenue = completedJobs.reduce(
    (sum, job) => sum + calculateInvoiceTotal(job.invoiceItems || []),
    0,
  );

  const pendingRevenue = pendingJobs.reduce(
    (sum, job) => sum + calculateInvoiceTotal(job.invoiceItems || []),
    0,
  );

  const totalParts = jobsWithDetails.reduce((sum, job) => {
    const items = job.invoiceItems || [];
    return (
      sum +
      items
        .filter((item) => item.type === "PARTS")
        .reduce((itemSum, item) => itemSum + item.quantity * item.unit_price, 0)
    );
  }, 0);

  const totalLabor = jobsWithDetails.reduce((sum, job) => {
    const items = job.invoiceItems || [];
    return (
      sum +
      items
        .filter((item) => item.type === "LABOR")
        .reduce((itemSum, item) => itemSum + item.quantity * item.unit_price, 0)
    );
  }, 0);

  // Recent invoices (sorted by date)
  const recentJobs = [...jobsWithDetails]
    .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
    .slice(0, 10);

  return (
    <WorkshopLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            Finances
          </h1>
          <p className="text-sm text-muted-foreground">
            Track revenue, invoices, and financial performance.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Completed Revenue"
            value={formatCurrency(completedRevenue)}
            icon={<Banknote className="h-5 w-5" />}
          />
          <StatCard
            title="Pending Revenue"
            value={formatCurrency(pendingRevenue)}
            icon={<TrendingUp className="h-5 w-5" />}
          />
          <StatCard
            title="Parts Revenue"
            value={formatCurrency(totalParts)}
            icon={<Package className="h-5 w-5" />}
          />
          <StatCard
            title="Labor Revenue"
            value={formatCurrency(totalLabor)}
            icon={<Wrench className="h-5 w-5" />}
          />
        </div>

        {/* Recent Invoices */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-card-foreground">
              Recent Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="text-muted-foreground font-semibold">
                      Job
                    </TableHead>
                    <TableHead className="text-muted-foreground font-semibold">
                      Vehicle
                    </TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-center">
                      Status
                    </TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-right">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentJobs.map((job) => {
                    const status = statusConfig[job.status];
                    const total = calculateInvoiceTotal(job.invoiceItems || []);

                    return (
                      <TableRow key={job.id} className="border-border">
                        <TableCell className="font-medium text-card-foreground">
                          <span className="line-clamp-1">{job.complaint}</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {job.vehicle
                            ? `${job.vehicle.make} ${job.vehicle.model} (${job.vehicle.reg_number})`
                            : "N/A"}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={cn("text-[10px]", status.className)}
                          >
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-card-foreground">
                          {formatCurrency(total)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </WorkshopLayout>
  );
}
