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
  // Job Statuses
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
    className: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-chart-5/20 text-chart-5 border-chart-5/30",
  },
};

const invoiceStatusConfig = {
  PAID: {
    label: "Paid",
    className: "bg-primary/20 text-primary border-primary/30",
  },
  UNPAID: {
    label: "Unpaid",
    className: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-slate-200 text-slate-700 border-slate-300",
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

  // 1. Revenue Collected: Sum of inv.total_amount where inv.status === 'PAID'
  // Note: inv.total_amount is already net of discount per our updated save logic
  const revenueCollected = jobs.reduce((sum, job) => {
    const inv = job.invoice?.[0];
    if (inv?.status === "PAID") {
      return sum + (inv.total_amount || 0);
    }
    return sum;
  }, 0);
 
  // 2. Outstanding Payments: Sum of inv.total_amount where inv.status === 'UNPAID' AND job.status is 'COMPLETED' or 'DELIVERED'
  const outstandingPayments = jobs.reduce((sum, job) => {
    const inv = job.invoice?.[0];
    if (
      inv?.status === "UNPAID" &&
      (job.status === "COMPLETED" || job.status === "DELIVERED")
    ) {
      return sum + (inv.total_amount || 0);
    }
    return sum;
  }, 0);

  // 3. Projected Pipeline: Sum of inv.total_amount where inv.status === 'UNPAID' AND job.status is 'PENDING', 'IN_PROGRESS', or 'WAITING_PARTS'
  const projectedPipeline = jobs.reduce((sum, job) => {
    const inv = job.invoice?.[0];
    if (
      inv?.status === "UNPAID" &&
      ["PENDING", "IN_PROGRESS", "WAITING_PARTS"].includes(job.status)
    ) {
      return sum + (inv.total_amount || 0);
    }
    return sum;
  }, 0);

  // 4. Total Discounts Given
  const totalDiscounts = jobs.reduce((sum, job) => {
    const inv = job.invoice?.[0];
    // We track discounts for all non-cancelled invoices
    if (inv && inv.status !== "CANCELLED") {
      return sum + (inv.discount_amount || 0);
    }
    return sum;
  }, 0);

  // 5. Parts vs Labor (Paid): For all jobs with PAID invoices, calculate percentage split
  let totalPartsPaid = 0;
  let totalLaborPaid = 0;
  let totalDiscountsPaid = 0;
  let totalPartsCostPaid = 0;

  jobs.forEach((job) => {
    const inv = job.invoice?.[0];
    if (inv?.status === "PAID") {
      const items = inv.invoice_items || [];
      totalDiscountsPaid += (inv.discount_amount || 0);
      items.forEach((item: any) => {
        if (item.type === "PART") {
          totalPartsPaid += (item.quantity || 1) * (item.unit_price || 0);
          totalPartsCostPaid += (item.quantity || 1) * (item.unit_cost || 0);
        } else if (item.type === "LABOR") {
          totalLaborPaid += (item.quantity || 1) * (item.unit_price || 0);
        }
      });
    }
  });

  // Gross Profit = Total Paid (Revenue) - Total Parts Cost - Discounts
  // (Labor cost is assumed to be the labor price minus overhead, but here we only track Parts COGS)
  const grossProfit = Math.max(0, revenueCollected - totalPartsCostPaid);

  // Parts Markup % = ((Total Parts Sales - Total Parts Cost) / Total Parts Cost) * 100
  const partsMarkup = totalPartsCostPaid > 0
    ? `${Math.round(((totalPartsPaid - totalPartsCostPaid) / totalPartsCostPaid) * 100)}%`
    : "0%";

  // Net Labor = Total Labor - Discounts
  const netLaborPaid = Math.max(0, totalLaborPaid - totalDiscountsPaid);
  const totalPaidNet = totalPartsPaid + netLaborPaid;

  const partsVsLabor = totalPaidNet > 0
    ? `${Math.round((totalPartsPaid / totalPaidNet) * 100)}% / ${
      Math.round((netLaborPaid / totalPaidNet) * 100)
    }%`
    : "0% / 0%";

  // Recent invoices (Only jobs with invoices, first 10)
  const recentInvoices = jobs
    .filter((job) => job.invoice && job.invoice.length > 0)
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
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Revenue Collected"
            value={formatCurrency(revenueCollected)}
            icon={<Banknote className="h-5 w-5" />}
          />
          <StatCard
            title="Gross Profit"
            value={formatCurrency(grossProfit)}
            icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
          />
          <StatCard
            title="Outstanding"
            value={formatCurrency(outstandingPayments)}
            icon={<TrendingUp className="h-5 w-5 rotate-90" />}
          />
          <StatCard
            title="WIP Pipeline"
            value={formatCurrency(projectedPipeline)}
            icon={<Package className="h-5 w-5" />}
          />
          <StatCard
            title="Total Discounts"
            value={formatCurrency(totalDiscounts)}
            icon={<TrendingUp className="h-5 w-5 rotate-180 text-rose-500" />}
          />
          <StatCard
            title="Parts Markup"
            value={partsMarkup}
            icon={<TrendingUp className="h-5 w-5 text-primary" />}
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
                      Invoice Status
                    </TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-right">
                      Amount
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentInvoices.map((job) => {
                    const inv = job.invoice?.[0];
                    const invStatus = inv?.status || "UNPAID";
                    const status = (invoiceStatusConfig as any)[invStatus] ||
                      invoiceStatusConfig.UNPAID;

                    const isInProgress = !["COMPLETED", "DELIVERED"].includes(
                      job.status,
                    );

                    return (
                      <TableRow key={job.id} className="border-border">
                        <TableCell className="font-medium text-card-foreground">
                          <span className="text-primary font-mono mr-2">
                            {job.job_number}
                          </span>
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
                            {isInProgress && "*"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-card-foreground">
                          {formatCurrency(inv?.total_amount || 0)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
            <div className="mt-4 text-xs text-muted-foreground italic">
              * Projected invoice for a job that is still in progress.
            </div>
          </CardContent>
        </Card>
      </div>
    </WorkshopLayout>
  );
}
