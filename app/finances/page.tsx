export const dynamic = "force-dynamic";

"use client";

import { Suspense, useMemo } from "react";
import { 
  Banknote, 
  ChevronLeft, 
  ChevronRight, 
  Package, 
  TrendingDown, 
  TrendingUp, 
  Wrench,
  CalendarDays,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { WorkshopLayout } from "@/components/workshop-layout";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useMaxFinanceDate } from "@/hooks/useMaxFinanceDate";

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

function FinancesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Parse Month/Year from URL
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const month = searchParams.get("month") ? parseInt(searchParams.get("month")!) : currentMonth;
  const year = searchParams.get("year") ? parseInt(searchParams.get("year")!) : currentYear;

  const { jobs: currentJobs, loading, error } = useFinanceData(month, year);
  
  // Fetch previous month for comparison
  const prevMonthDate = new Date(year, month - 1, 1);
  const { jobs: prevJobs, loading: prevLoading } = useFinanceData(
    prevMonthDate.getMonth(),
    prevMonthDate.getFullYear()
  );
  
  const { maxDate, loading: maxDateLoading } = useMaxFinanceDate();

  const isNextDisabled = useMemo(() => {
    if (!maxDate) return false;
    
    // Convert current year/month and max year/month to a comparable number (YYYYMM)
    const currentVal = year * 100 + month;
    const maxVal = maxDate.year * 100 + maxDate.month;
    
    return currentVal >= maxVal;
  }, [month, year, maxDate]);

  const navigateMonth = (direction: number) => {
    const newDate = new Date(year, month + direction, 1);
    const params = new URLSearchParams(searchParams);
    params.set("month", newDate.getMonth().toString());
    params.set("year", newDate.getFullYear().toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const resetToCurrent = () => {
    router.push(pathname);
  };

  const monthName = new Intl.DateTimeFormat("en-US", { month: "long" }).format(new Date(year, month));

  // --- Calculations for Current Month ---
  const stats = useMemo(() => {
    const calcStats = (data: any[], m: number, y: number) => {
      const isPaidInMonth = (job: any) => {
        const inv = job.invoice?.[0];
        if (inv?.status !== "PAID" || !inv.paid_at) return false;
        const paidDate = new Date(inv.paid_at);
        return paidDate.getMonth() === m && paidDate.getFullYear() === y;
      };

      const revenue = data.reduce((sum, job) => 
        isPaidInMonth(job) ? sum + (job.invoice[0].total_amount || 0) : sum
      , 0);

      const outstanding = data.reduce((sum, job) => {
        const inv = job.invoice?.[0];
        return (inv?.status === "UNPAID" && ["COMPLETED", "DELIVERED"].includes(job.status))
          ? sum + (inv.total_amount || 0) : sum;
      }, 0);

      const pipeline = data.reduce((sum, job) => {
        const inv = job.invoice?.[0];
        const isCompleted = ["COMPLETED", "DELIVERED", "CANCELLED"].includes(job.status);
        return (inv?.status === "UNPAID" && !isCompleted)
          ? sum + (inv.total_amount || 0) : sum;
      }, 0);

      const discounts = data.reduce((sum, job) => 
        isPaidInMonth(job) ? sum + (job.invoice[0].discount_amount || 0) : sum
      , 0);

      let partsPaid = 0;
      let partsCostPaid = 0;
      data.forEach(job => {
        if (isPaidInMonth(job)) {
          (job.invoice[0].invoice_items || []).forEach((item: any) => {
            if (item.type === "PART") {
              partsPaid += (item.quantity || 1) * (item.unit_price || 0);
              partsCostPaid += (item.quantity || 1) * (item.unit_cost || 0);
            }
          });
        }
      });

      const profit = Math.max(0, revenue - partsCostPaid);
      return { revenue, outstanding, pipeline, discounts, profit, partsPaid, partsCostPaid };
    };

    const current = calcStats(currentJobs, month, year);
    const prevDate = new Date(year, month - 1, 1);
    const prev = calcStats(prevJobs, prevDate.getMonth(), prevDate.getFullYear());

    const calcTrend = (now: number, then: number) => {
      if (then === 0) return now > 0 ? { value: 100, positive: true } : undefined;
      const diff = ((now - then) / then) * 100;
      return { value: Math.abs(Math.round(diff)), positive: diff >= 0 };
    };

    return {
      ...current,
      revenueTrend: calcTrend(current.revenue, prev.revenue),
      profitTrend: calcTrend(current.profit, prev.profit),
      partsMarkup: current.partsCostPaid > 0
        ? `${Math.round(((current.partsPaid - current.partsCostPaid) / current.partsCostPaid) * 100)}%`
        : "0%"
    };
  }, [currentJobs, prevJobs]);

  const sortedInvoices = useMemo(() => {
    const getRelevantDate = (job: any) => {
      const inv = job.invoice?.[0];
      if (inv?.paid_at) return new Date(inv.paid_at).getTime();
      if (job.completed_date) return new Date(job.completed_date).getTime();
      return new Date(job.created_at).getTime();
    };

    return [...currentJobs]
      .filter((job) => {
        const inv = job.invoice?.[0];
        const paidAt = inv?.paid_at ? new Date(inv.paid_at) : null;
        const completedAt = job.completed_date ? new Date(job.completed_date) : null;
        
        const matchesPaid = paidAt && paidAt.getMonth() === month && paidAt.getFullYear() === year;
        const matchesCompleted = completedAt && completedAt.getMonth() === month && completedAt.getFullYear() === year;
        
        return (matchesPaid || matchesCompleted) && !!inv;
      })
      .sort((a, b) => getRelevantDate(b) - getRelevantDate(a));
  }, [currentJobs, month, year]);

  const recentInvoices = sortedInvoices.slice(0, 10);

  if (loading || (prevLoading && stats.revenue === 0)) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <TrendingUp className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse">Analyzing Financial Data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center text-destructive">
        Error loading finances: {error}
      </div>
    );
  }


  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Finances</h1>
          <p className="text-sm text-muted-foreground">Detailed insights for {monthName} {year}</p>
        </div>
        
        <div className="flex items-center gap-2 bg-card border border-border p-1 rounded-lg self-start">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigateMonth(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 px-3 py-1 min-w-[140px] justify-center text-sm font-semibold">
            <CalendarDays className="h-4 w-4 text-primary" />
            {monthName} {year}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8" 
            onClick={() => navigateMonth(1)}
            disabled={isNextDisabled || maxDateLoading}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="w-[1px] h-4 bg-border mx-1" />
          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs font-medium" onClick={resetToCurrent}>
            Current Month
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Revenue Collected"
          value={formatCurrency(stats.revenue)}
          icon={<Banknote className="h-5 w-5" />}
          trend={stats.revenueTrend}
        />
        <StatCard
          title="Gross Profit"
          value={formatCurrency(stats.profit)}
          icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
          trend={stats.profitTrend}
        />
        <StatCard
          title="Outstanding"
          value={formatCurrency(stats.outstanding)}
          icon={<TrendingUp className="h-5 w-5 rotate-90" />}
        />
        <StatCard
          title="WIP Pipeline"
          value={formatCurrency(stats.pipeline)}
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          title="Total Discounts"
          value={formatCurrency(stats.discounts)}
          icon={<TrendingUp className="h-5 w-5 rotate-180 text-rose-500" />}
        />
        <StatCard
          title="Parts Markup"
          value={stats.partsMarkup}
          icon={<TrendingUp className="h-5 w-5 text-primary" />}
        />
      </div>

      {/* Main Content Area */}
      {currentJobs.length === 0 ? (
        <Card className="bg-card/50 border-dashed border-2 flex flex-col items-center justify-center py-20 text-center">
          <div className="bg-muted/30 p-4 rounded-full mb-4">
            <CalendarDays className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <CardTitle className="text-muted-foreground text-lg font-medium">No financial data for this period</CardTitle>
          <p className="text-muted-foreground/60 text-sm max-w-[280px] mt-1">
            Try switching to another month or record new invoices to see insights here.
          </p>
        </Card>
      ) : (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-card-foreground">Recent Invoices for {monthName}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead className="text-muted-foreground font-semibold">Job</TableHead>
                    <TableHead className="text-muted-foreground font-semibold">Vehicle</TableHead>
                    <TableHead className="text-muted-foreground font-semibold">Date</TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-center">Invoice Status</TableHead>
                    <TableHead className="text-muted-foreground font-semibold text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentInvoices.map((job) => {
                    const inv = job.invoice?.[0];
                    const invStatus = inv?.status || "UNPAID";
                    const status = (invoiceStatusConfig as any)[invStatus] || invoiceStatusConfig.UNPAID;
                    const isInProgress = !["COMPLETED", "DELIVERED"].includes(job.status);
                    const isDebtor = job.status === "DELIVERED" && invStatus === "UNPAID";

                    // Date Logic
                    let displayDate = job.completed_date ? new Date(job.completed_date) : new Date(job.created_at);
                    let dateLabel = "Ready for Payment";
                    
                    if (inv?.paid_at) {
                      displayDate = new Date(inv.paid_at);
                      dateLabel = "Paid";
                    } else if (job.completed_date) {
                      displayDate = new Date(job.completed_date);
                      dateLabel = "Ready for Payment";
                    }

                    return (
                      <TableRow 
                        key={job.id} 
                        className={cn(
                          "border-border transition-colors",
                          isDebtor && "bg-rose-500/5 hover:bg-rose-500/10 border-l-2 border-l-rose-500"
                        )}
                      >
                        <TableCell className="font-medium text-card-foreground">
                          <div className="flex items-center gap-2">
                            <span className="text-primary font-mono">{job.job_number}</span>
                            <span className="line-clamp-1">{job.complaint}</span>
                            {isDebtor && (
                              <AlertCircle className="h-4 w-4 text-rose-500 flex-shrink-0" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {job.vehicle ? `${job.vehicle.make} ${job.vehicle.model} (${job.vehicle.reg_number})` : "N/A"}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60 leading-none mb-1">
                              {dateLabel}
                            </span>
                            <span className="text-xs font-medium text-muted-foreground">
                              {displayDate.toLocaleDateString("en-GB")}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className={cn("text-[10px]", status.className)}>
                            {status.label}{isInProgress && "*"}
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
            {sortedInvoices.length > 10 && (
              <div className="mt-4 flex justify-center">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/jobs?month=${month}&year=${year}`} className="text-xs text-primary font-medium flex items-center gap-2">
                    View All {sortedInvoices.length} Invoices for {monthName}
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function FinancesPage() {
  return (
    <WorkshopLayout>
      <Suspense fallback={
        <div className="flex h-[calc(100vh-200px)] items-center justify-center">
          <TrendingUp className="h-8 w-8 animate-spin text-primary" />
        </div>
      }>
        <FinancesContent />
      </Suspense>
    </WorkshopLayout>
  );
}
