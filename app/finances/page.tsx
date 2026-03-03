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
import { formatCurrency } from "@/lib/formatters";
import { useFinanceData } from "@/hooks/useFinanceData";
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

export default function FinancesPage() {
  const { jobs, loading, error } = useFinanceData();

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex h-[calc(100vh-200px)] items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <TrendingUp className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground animate-pulse">
              Loading Financial Data...
            </p>
          </div>
        </div>
      </WorkshopLayout>
    );
  }

  if (error) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center text-destructive">
          Error loading finances: {error}
        </div>
      </WorkshopLayout>
    );
  }

  // Calculate totals from real data
  const jobsWithDetails = jobs;

  const completedJobs = jobsWithDetails.filter(
    (j: any) => j.status === "COMPLETED" || j.status === "DELIVERED",
  );
  const pendingJobs = jobsWithDetails.filter(
    (j: any) => j.status !== "COMPLETED" && j.status !== "DELIVERED",
  );

  const calculateTotal = (job: any) => {
    if (job.invoice?.total_amount) return job.invoice.total_amount;
    return (job.invoiceItems || []).reduce(
      (sum: number, item: any) => sum + (item.quantity || 1) * item.unit_price,
      0,
    );
  };

  const completedRevenue = completedJobs.reduce(
    (sum: number, job: any) => sum + calculateTotal(job),
    0,
  );

  const pendingRevenue = pendingJobs.reduce(
    (sum: number, job: any) => sum + calculateTotal(job),
    0,
  );

  const totalParts = jobsWithDetails.reduce((sum: number, job: any) => {
    const items = job.invoiceItems || [];
    return (
      sum +
      items
        .filter((item: any) => item.type === "PART")
        .reduce(
          (itemSum: number, item: any) =>
            itemSum + (item.quantity || 1) * item.unit_price,
          0,
        )
    );
  }, 0);

  const totalLabor = jobsWithDetails.reduce((sum: number, job: any) => {
    const items = job.invoiceItems || [];
    return (
      sum +
      items
        .filter((item: any) => item.type === "LABOR")
        .reduce(
          (itemSum: number, item: any) =>
            itemSum + (item.quantity || 1) * item.unit_price,
          0,
        )
    );
  }, 0);

  // Recent invoices (already sorted by hook)
  const recentJobs = jobsWithDetails.slice(0, 10);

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
                    const status = (statusConfig as any)[job.status] ||
                      statusConfig.PENDING;
                    const total = calculateTotal(job);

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
