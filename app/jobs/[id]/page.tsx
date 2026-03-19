"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Car,
  Clock,
  FileText,
  Gauge,
  Mail,
  MapPin,
  Phone,
  Plus,
  Printer,
  Receipt,
  Save,
  Trash2,
  User,
  Wrench,
  XCircle,
} from "lucide-react";
import { WorkshopLayout } from "@/components/workshop-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useJobDetail } from "@/hooks/useJobDetail";
import { useWorkshopSettings } from "@/hooks/useWorkshopSettings";
import {
  type InvoiceItem,
  type InvoiceItemType,
  type InvoiceStatus,
  type JobStatus,
} from "@/lib/data";

const statusConfig: Record<
  JobStatus,
  { label: string; className: string }
> = {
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

import { formatCurrency, formatNumber } from "@/lib/formatters";

function formatDate(dateValue: string | Date | null | undefined): string {
  if (!dateValue) return "Not Scheduled"; // Catch null or undefined

  const date = new Date(dateValue);

  // Catch invalid date strings
  if (isNaN(date.getTime())) return "Invalid Date";

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { job, loading, error, refreshJob } = useJobDetail(id);
  const { settings: workshop } = useWorkshopSettings();
  const printRef = useRef<HTMLDivElement>(null);

  // Editable state
  const [mechanicNotes, setMechanicNotes] = useState("");
  const [invoiceItemsList, setInvoiceItemsList] = useState<InvoiceItem[]>([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [currentStatus, setCurrentStatus] = useState<JobStatus>("PENDING");
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus>("UNPAID");
  const [isSaving, setIsSaving] = useState(false);
  const [showDeliveryConfirm, setShowDeliveryConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [pendingJobStatus, setPendingJobStatus] = useState<JobStatus | null>(
    null,
  );

  // Track if changes have been made
  const hasUnsavedChanges = useMemo(() => {
    if (!job) return false;

    const notesChanged = mechanicNotes !== (job.mechanic_notes || "");
    const statusChanged = currentStatus !== job.status;

    let invItemsChanged = false;
    const originalInvItems = (job.invoice && job.invoice[0]?.invoice_items) ||
      [];
    const originalInvStatus = (job.invoice && job.invoice[0]?.status) ||
      "UNPAID";

    const invStatusChanged = invoiceStatus !== originalInvStatus;
    const discountChanged = discountAmount !== (job.invoice && job.invoice[0]?.discount_amount || 0);

    if (invoiceItemsList.length !== originalInvItems.length) {
      invItemsChanged = true;
    } else {
      for (let i = 0; i < invoiceItemsList.length; i++) {
        const current = invoiceItemsList[i];
        const original = originalInvItems[i];
        if (
          current.description !== original.description ||
          current.quantity !== original.quantity ||
          current.unit_price !== original.unit_price ||
          current.type !== original.type
        ) {
          invItemsChanged = true;
          break;
        }
      }
    }

    return notesChanged || statusChanged || invItemsChanged || invStatusChanged || discountChanged;
  }, [
    job,
    mechanicNotes,
    currentStatus,
    invoiceItemsList,
    invoiceStatus,
  ]);

  // Browser-level navigation block
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // Load initial data
  useEffect(() => {
    if (job) {
      setMechanicNotes(job.mechanic_notes || "");
      setCurrentStatus(job.status);

      // Map the nested invoice_items from Supabase!
      // Supabase returns 'invoice' as an array, so we grab the first one [0]
      if (job.invoice && job.invoice.length > 0) {
        setInvoiceItemsList(job.invoice[0].invoice_items || []);
        setInvoiceStatus(job.invoice[0].status);
        setDiscountAmount(job.invoice[0].discount_amount || 0);
      } else {
        setInvoiceItemsList([]);
        setInvoiceStatus("UNPAID");
        setDiscountAmount(0);
      }
    }
  }, [job]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      
      const { data: profile } = await supabase
        .from("profiles")
        .select("workshop_id")
        .eq("id", user.id)
        .single();
        
      if (!profile?.workshop_id) throw new Error("Workshop context not found");
      const workshopId = profile.workshop_id;

      // 1. Update Job Details
      const updateData: any = {
        mechanic_notes: mechanicNotes,
        status: currentStatus,
      };

      // Set completed_date if moving to DELIVERED and it wasn't set before
      if (currentStatus === "DELIVERED" && job && !job.completed_date) {
        updateData.completed_date = new Date().toISOString();
      }

      const { error: jobError } = await supabase
        .from("job")
        .update(updateData)
        .eq("id", id);

      if (jobError) throw jobError;

      // 2. Ensure Invoice Exists
      let invoiceId = "";
      // Check if job already has an invoice
      const { data: existingInvoices, error: fetchInvoiceError } =
        await supabase
          .from("invoice")
          .select("id")
          .eq("job_id", id);

      if (fetchInvoiceError) throw fetchInvoiceError;

      if (existingInvoices && existingInvoices.length > 0) {
        invoiceId = existingInvoices[0].id;
      } else {
        const { data: newInvoice, error: createInvoiceError } = await supabase
          .from("invoice")
          .insert({
            workshop_id: workshopId,
            job_id: id,
            status: invoiceStatus,
            total_amount: 0,
            discount_amount: discountAmount,
          })
          .select()
          .single();

        if (createInvoiceError) throw createInvoiceError;
        invoiceId = newInvoice.id;
      }

      // 3. The "Wipe and Replace" Sync for Invoice Items
      // Delete existing items
      const { error: deleteError } = await supabase
        .from("invoice_items")
        .delete()
        .eq("invoice_id", invoiceId);

      if (deleteError) throw deleteError;

      // Insert new items
      if (invoiceItemsList.length > 0) {
        const itemsToInsert = invoiceItemsList.map((item) => {
          // Strip ID to let Supabase generate fresh UUIDs
          const { id: _oldId, ...rest } = item;
          return {
            ...rest,
            workshop_id: workshopId,
            invoice_id: invoiceId,
            type: item.type, // types now match
          };
        });

        const { error: insertError } = await supabase
          .from("invoice_items")
          .insert(itemsToInsert as any);

        if (insertError) throw insertError;
      }

      // 4. Update Invoice Total
      const totalAmount = calculateTotal();
      const { error: updateTotalError } = await supabase
        .from("invoice")
        .update({
          total_amount: totalAmount,
          discount_amount: discountAmount,
          status: invoiceStatus,
        })
        .eq("id", invoiceId);

      if (updateTotalError) throw updateTotalError;

      toast.success("Changes saved successfully!");
      refreshJob(); // Reload data to ensure sync
    } catch (err: any) {
      console.error("Error saving job:", err);
      toast.error(`Error saving: ${err.message}`);
      return false;
    } finally {
      setIsSaving(false);
    }
    return true;
  };

  const handleCancel = async () => {
    try {
      setIsSaving(true);
      const { error } = await supabase
        .from("job")
        .update({ status: "CANCELLED" })
        .eq("id", id);

      if (error) throw error;

      toast.success("Job cancelled successfully");
      refreshJob();
    } catch (err: any) {
      console.error("Error cancelling job:", err);
      toast.error(`Error: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center">
          Loading Job Details...
        </div>
      </WorkshopLayout>
    );
  }

  if (error || !job) {
    return (
      <WorkshopLayout>
        <div className="flex h-screen items-center justify-center text-red-500">
          Error loading job: {error || "Job not found"}
        </div>
      </WorkshopLayout>
    );
  }

  const vehicle = job.vehicle;
  const customer = vehicle?.customer;
  const status = statusConfig[currentStatus];

  const calculateSubtotal = () =>
    invoiceItemsList.reduce(
      (sum, item) => sum + item.quantity * item.unit_price,
      0,
    );

  const calculateTotal = () => Math.max(0, calculateSubtotal() - discountAmount);

  const partsTotal = invoiceItemsList
    .filter((item) => item.type === "PART")
    .reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const laborTotal = invoiceItemsList
    .filter((item) => item.type === "LABOR")
    .reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const addInvoiceItem = () => {
    // For now, we only update local state for invoice items as per instructions
    const newItem: InvoiceItem = {
      id: `item-new-${Date.now()}`,
      invoice_id: job.invoice?.[0]?.id || "", // Fallback if no invoice exists yet
      description: "",
      quantity: 1,
      unit_price: 0,
      unit_cost: 0,
      type: "LABOR",
    };
    setInvoiceItemsList([...invoiceItemsList, newItem]);
  };

  const updateInvoiceItem = (
    id: string,
    field: keyof InvoiceItem,
    value: string | number,
  ) => {
    const updatedList = invoiceItemsList.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };

        // Notify if cost exceeds price for Part items
        if (updatedItem.type === "PART") {
          const cost = updatedItem.unit_cost || 0;
          const price = updatedItem.unit_price || 0;
          if (cost > price && (field === "unit_cost" || field === "unit_price")) {
            toast.warning(`Loss Warning: Purchase cost ($${cost}) is higher than selling price ($${price}) for this part.`, {
              duration: 4000,
              id: `margin-warning-${id}`, // Prevent duplicate toasts for same item
            });
          }
        }
        return updatedItem;
      }
      return item;
    });
    setInvoiceItemsList(updatedList);
  };

  const removeInvoiceItem = (id: string) => {
    setInvoiceItemsList(invoiceItemsList.filter((item) => item.id !== id));
  };

  const handlePrint = () => {
    // Smart file naming for PDF
    const originalTitle = document.title;
    const jobNumber = job.job_number;
    const make = vehicle?.make || "";
    const model = vehicle?.model || "";
    document.title = `Invoice_${jobNumber}_${make}_${model}`.replace(/\s+/g, '_');
    
    window.print();
    
    // Restore title after a short delay so the print job captures it but it's restored for the UI
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  return (
    <WorkshopLayout>
      {/* Print-only invoice */}
      <div className="hidden print:block print:p-6 text-black bg-white font-sans leading-snug" ref={printRef} style={{ color: '#000000', fontFamily: 'Inter, Helvetica, sans-serif', lineHeight: '1.2' }}>
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            @page { size: auto; margin: 5mm; }
            body { margin: 0; }
            .print-hidden { display: none !important; }
          }
        `}} />
        <div className="max-w-4xl mx-auto">
          {/* Header Branding */}
          <div className="flex justify-between items-start mb-6 border-b-[0.5pt] border-black pb-4">
            <div>
              <h1 className="text-[20pt] font-bold uppercase tracking-tight leading-none mb-1">
                {workshop?.shop_name || "Workshop Invoice"}
              </h1>
              <p className="text-[8pt] text-gray-500 uppercase tracking-widest font-semibold">Workshop Invoice</p>
            </div>
            <div className="text-right">
              <h2 className="text-[14pt] font-black uppercase tracking-tighter text-gray-300">Official Invoice</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12 mb-6 text-[11pt]">
            <div className="space-y-0.5">
              <h3 className="font-bold uppercase text-[8pt] tracking-widest mb-1.5 border-b border-black pb-0.5 w-fit">Customer</h3>
              <p className="font-semibold">{customer?.name}</p>
              <p>{customer?.phone}</p>
              <p>{customer?.email}</p>
              <p className="max-w-[280px] leading-tight">{customer?.address}</p>
            </div>
            <div className="space-y-0.5">
              <h3 className="font-bold uppercase text-[8pt] tracking-widest mb-1.5 border-b border-black pb-0.5 w-fit">Vehicle</h3>
              <p className="font-semibold">
                {vehicle?.year} {vehicle?.make} {vehicle?.model}
              </p>
              <p><span className="font-medium">Registration:</span> {vehicle?.reg_number}</p>
              <p><span className="font-medium">Mileage In:</span> {formatNumber(job.mileage_in)} Km</p>
              <p><span className="font-medium">Job No:</span> {job.job_number}</p>
              <p><span className="font-medium">Date:</span> {formatDate(new Date())}</p>
            </div>
          </div>

          <div className="mb-4 p-3 border border-black/10 rounded-sm italic text-[10pt] bg-gray-50/50">
            <h3 className="font-bold uppercase text-[7pt] tracking-widest mb-0.5 non-italic not-italic">Service Complaint</h3>
            <p className="leading-tight">"{job.complaint}"</p>
          </div>

          <table className="w-full text-[11pt] mb-4 border-collapse">
            <thead>
              <tr className="border-y-[0.5pt] border-black">
                <th className="text-left py-2 px-2 font-bold uppercase text-[8pt]">Description</th>
                <th className="text-center py-2 px-2 font-bold uppercase text-[8pt] w-24">Type</th>
                <th className="text-center py-2 px-2 font-bold uppercase text-[8pt] w-16">Qty</th>
                <th className="text-right py-2 px-2 font-bold uppercase text-[8pt] w-32">Unit Price</th>
                <th className="text-right py-2 px-2 font-bold uppercase text-[8pt] w-32">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y-[0.2pt] divide-black/10">
              {invoiceItemsList.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 px-2 align-top">{item.description}</td>
                  <td className="text-center py-2.5 px-2 align-top text-[9pt] uppercase text-gray-500">{item.type}</td>
                  <td className="text-center py-2.5 px-2 align-top">{formatNumber(item.quantity)}</td>
                  <td className="text-right py-2.5 px-2 align-top">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="text-right py-2.5 px-2 align-top font-medium">
                    {formatCurrency(item.quantity * item.unit_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end pt-2">
            <div className="w-72 space-y-1 text-[11pt]">
              <div className="flex justify-between items-center py-0.5">
                <span className="text-gray-500 text-[10pt]">Parts Subtotal:</span>
                <span className="font-medium">{formatCurrency(partsTotal)}</span>
              </div>
              <div className="flex justify-between items-center py-0.5">
                <span className="text-gray-500 text-[10pt]">Labor Subtotal:</span>
                <span className="font-medium">{formatCurrency(laborTotal)}</span>
              </div>
              
              {discountAmount > 0 && (
                <div className="flex justify-between items-center py-0.5 text-red-600 font-bold">
                  <span className="text-[10pt]">Labor Discount:</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              
              <div className="pt-2 mt-2 border-t-[1pt] border-black">
                <div className="flex justify-between items-center">
                  <span className="text-[11pt] font-black uppercase tracking-tighter">Final Total</span>
                  <span className="text-[15pt] font-black tracking-tight">{formatCurrency(calculateTotal())}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-black/5 text-center">
            <p className="text-[9pt] font-bold mb-1 uppercase tracking-wider">Thank you for trusting {workshop?.shop_name || "us"}!</p>
            <p className="text-[8pt] text-gray-500 max-w-sm mx-auto leading-normal">
              All parts are subject to workshop warranty. We appreciate your business and hope to see you again for your next service.
            </p>
            
            <footer className="mt-10 text-[8pt] text-gray-400 font-light italic">
              Generated by RevTrack — Tracking every rev of the business
            </footer>
          </div>
        </div>
      </div>

      {/* Screen content */}
      <div className="space-y-6 print:hidden">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              if (hasUnsavedChanges) {
                e.preventDefault();
                setShowExitConfirm(true);
              } else {
                router.push("/jobs");
              }
            }}
            className="w-fit -ml-2 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Button>

          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">
                  Job {job.job_number}
                </h1>
                <Badge
                  variant="outline"
                  className={cn("text-xs", status.className)}
                >
                  {status.label}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Scheduled: {formatDate(job.scheduled_date)}
                </span>
                <span className="text-muted-foreground/50">|</span>
                <span>Created: {formatDate(job.created_at)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Select
                value={currentStatus}
                onValueChange={(val) => {
                  const newStatus = val as JobStatus;
                  if (newStatus === "DELIVERED" && invoiceStatus !== "PAID") {
                    setPendingJobStatus(newStatus);
                    setShowDeliveryConfirm(true);
                  } else {
                    setCurrentStatus(newStatus);
                  }
                }}
              >
                <SelectTrigger className="w-[160px] bg-input border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {Object.entries(statusConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Invoice Status Selection */}
              <Select
                value={invoiceStatus}
                onValueChange={(val) => {
                  const newStatus = val as InvoiceStatus;
                  const incompleteStatuses: JobStatus[] = [
                    "PENDING",
                    "IN_PROGRESS",
                    "WAITING_PARTS",
                  ];
                  if (
                    newStatus === "PAID" &&
                    incompleteStatuses.includes(currentStatus)
                  ) {
                    toast.error(
                      "Cannot set invoice to Paid for an incomplete job. Please complete or deliver the job first.",
                    );
                    return;
                  }
                  setInvoiceStatus(newStatus);
                }}
              >
                <SelectTrigger className="w-[140px] bg-input border-border text-xs">
                  <SelectValue placeholder="Invoice Status" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  <SelectItem value="UNPAID">Unpaid</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="gap-2 bg-transparent"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </Button>
              {currentStatus === "PENDING" && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel Job
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Are you absolutely sure?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This will mark this job as cancelled. This action cannot
                        be easily undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>No, keep it</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleCancel}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Yes, cancel job
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}

              <Button
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
                className="bg-primary text-primary-foreground gap-2 min-w-[120px]"
              >
                {isSaving
                  ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  )
                  : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Complaint */}
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-card-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Customer Complaint
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {job.complaint}
                </p>
              </CardContent>
            </Card>

            {/* Mechanic Notes - Editable */}
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-card-foreground flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-primary" />
                  Mechanic Notes
                  <span className="text-xs font-normal text-muted-foreground ml-auto">
                    (Editable)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={mechanicNotes}
                  onChange={(e) => setMechanicNotes(e.target.value)}
                  placeholder="Add mechanic notes, findings, and recommendations..."
                  className="bg-input border-border min-h-[120px] text-sm"
                />
              </CardContent>
            </Card>

            {/* Invoice - Editable */}
            <Card className="bg-card border-border">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base font-semibold text-card-foreground flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-primary" />
                    Invoice Items
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addInvoiceItem}
                    className="gap-1 bg-transparent"
                  >
                    <Plus className="h-3 w-3" />
                    Add Item
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 hover:bg-muted/30">
                        <TableHead className="text-muted-foreground font-semibold">
                          Description
                        </TableHead>
                        <TableHead className="text-muted-foreground font-semibold w-[80px]">
                          Type
                        </TableHead>
                        <TableHead className="text-muted-foreground font-semibold w-[80px] text-center">
                          Qty
                        </TableHead>
                        <TableHead className="text-muted-foreground font-semibold w-[100px] text-right font-mono text-[9px] uppercase tracking-tighter decoration-dotted underline underline-offset-4" title="Internal purchase cost for internal profit tracking only">
                          Cost (Unit)
                        </TableHead>
                        <TableHead className="text-muted-foreground font-semibold w-[100px] text-right">
                          Price (Unit)
                        </TableHead>
                        <TableHead className="text-muted-foreground font-semibold w-[100px] text-right">
                          Total
                        </TableHead>
                        <TableHead className="w-[50px]" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoiceItemsList.length === 0
                        ? (
                          <TableRow>
                            <TableCell
                              colSpan={7}
                              className="text-center text-muted-foreground py-8"
                            >
                              No items added yet. Click "Add Item" to start.
                            </TableCell>
                          </TableRow>
                        )
                        : (
                          invoiceItemsList.map((item) => (
                            <TableRow key={item.id} className="border-border">
                              <TableCell>
                                <Input
                                  value={item.description}
                                  onChange={(e) =>
                                    updateInvoiceItem(
                                      item.id,
                                      "description",
                                      e.target.value,
                                    )}
                                  placeholder="Item description"
                                  className="bg-input border-border h-8 text-sm"
                                />
                              </TableCell>
                              <TableCell>
                                <Select
                                  value={item.type}
                                  onValueChange={(val) =>
                                    updateInvoiceItem(
                                      item.id,
                                      "type",
                                      val as InvoiceItemType,
                                    )}
                                >
                                  <SelectTrigger className="bg-input border-border h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="bg-popover border-border">
                                    <SelectItem value="PART">Part</SelectItem>
                                    <SelectItem value="LABOR">Labor</SelectItem>
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell>
                                {item.type === "PART" ? (
                                  <Input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) =>
                                      updateInvoiceItem(
                                        item.id,
                                        "quantity",
                                        Number.parseInt(e.target.value) || 1,
                                      )}
                                    className="bg-input border-border h-8 text-sm text-center"
                                  />
                                ) : (
                                  <div className="text-center text-muted-foreground/30 text-xs italic">
                                    N/A
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                {item.type === "PART"
                                  ? (
                                    <Input
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={item.unit_cost}
                                      onChange={(e) =>
                                        updateInvoiceItem(
                                          item.id,
                                          "unit_cost",
                                          Number.parseFloat(e.target.value) ||
                                            0,
                                        )}
                                      placeholder="Cost"
                                      className="bg-input border-dashed border-muted-foreground/30 h-8 text-sm text-right focus-visible:ring-muted"
                                      title="Purchase Cost (Internal use only)"
                                    />
                                  )
                                  : (
                                    <div className="text-right text-muted-foreground/30 text-xs italic pr-3">
                                      N/A
                                    </div>
                                  )}
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.unit_price}
                                  onChange={(e) =>
                                    updateInvoiceItem(
                                      item.id,
                                      "unit_price",
                                      Number.parseFloat(e.target.value) || 0,
                                    )}
                                  className="bg-input border-border h-8 text-sm text-right"
                                />
                              </TableCell>
                              <TableCell className="text-right font-medium text-card-foreground">
                                {formatCurrency(
                                  item.quantity * item.unit_price,
                                )}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    removeInvoiceItem(item.id)}
                                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                    </TableBody>
                    {invoiceItemsList.length > 0 && (
                      <TableFooter className="bg-muted/20">
                        <TableRow className="border-border">
                          <TableCell
                            colSpan={5}
                            className="text-right text-muted-foreground"
                          >
                            Parts Subtotal
                          </TableCell>
                          <TableCell className="text-right font-medium text-card-foreground">
                            {formatCurrency(partsTotal)}
                          </TableCell>
                          <TableCell />
                        </TableRow>
                        <TableRow className="border-border">
                          <TableCell
                            colSpan={5}
                            className="text-right text-muted-foreground"
                          >
                            Labor Subtotal
                          </TableCell>
                          <TableCell className="text-right font-medium text-card-foreground">
                            {formatCurrency(laborTotal)}
                          </TableCell>
                          <TableCell />
                        </TableRow>
                        <TableRow className="border-border">
                          <TableCell
                            colSpan={5}
                            className="text-right text-rose-600 italic font-semibold"
                          >
                            Labor Discount
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <span className="text-rose-600 font-medium">-</span>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={discountAmount}
                                disabled={laborTotal === 0}
                                onChange={(e) => {
                                  let val = Number.parseFloat(e.target.value) || 0;
                                  if (val > laborTotal) {
                                    val = laborTotal;
                                    toast.warning(`Discount capped at labor subtotal (${formatCurrency(laborTotal)})`, {
                                      id: "discount-cap-warning",
                                    });
                                  }
                                  setDiscountAmount(val);
                                }}
                                className={cn(
                                  "bg-input focus-visible:ring-rose-500 h-8 w-24 text-sm text-right font-medium transition-colors",
                                  laborTotal === 0 ? "border-muted opacity-50 cursor-not-allowed" : "border-rose-200 text-rose-600"
                                )}
                                title={laborTotal === 0 ? "Add a labor item first to apply a discount" : "Labor Discount"}
                              />
                            </div>
                          </TableCell>
                          <TableCell />
                        </TableRow>
                        <TableRow className="border-t-2 border-border">
                          <TableCell
                            colSpan={5}
                            className="text-right font-semibold text-card-foreground"
                          >
                            Final Total
                          </TableCell>
                          <TableCell className="text-right font-bold text-lg text-primary">
                            {formatCurrency(calculateTotal())}
                          </TableCell>
                          <TableCell />
                        </TableRow>
                      </TableFooter>
                    )}
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Customer & Vehicle */}
          <div className="space-y-6">
            {/* Customer Info */}
            {customer && (
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-card-foreground flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Customer Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-semibold text-card-foreground">
                      {customer.name}
                    </p>
                  </div>
                  <Separator className="bg-border" />
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {customer.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {customer.phone}
                      </span>
                    </div>
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">
                        {customer.address}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Vehicle Info */}
            {vehicle && (
              <Card className="bg-card border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold text-card-foreground flex items-center gap-2">
                    <Car className="h-4 w-4 text-primary" />
                    Vehicle Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="font-semibold text-card-foreground">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </p>
                  </div>
                  <Separator className="bg-border" />
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">
                        Reg Number
                      </p>
                      <p className="font-mono font-semibold text-card-foreground">
                        {vehicle.reg_number}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">
                        Mileage In
                      </p>
                      <p className="font-semibold text-card-foreground flex items-center gap-1">
                        <Gauge className="h-3 w-3" />
                        {formatNumber(job.mileage_in)} Km
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
      <AlertDialog open={showExitConfirm} onOpenChange={setShowExitConfirm}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Unsaved Changes
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              You have unsaved changes. Do you want to save them before leaving?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2">
            <AlertDialogCancel
              className="border-border text-foreground hover:bg-secondary m-0"
              onClick={() => setShowExitConfirm(false)}
            >
              Cancel
            </AlertDialogCancel>
            <div className="flex flex-col-reverse sm:flex-row gap-2 flex-1 sm:justify-end">
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-secondary h-9 rounded-md px-3"
                onClick={() => {
                  setShowExitConfirm(false);
                  router.push("/jobs");
                }}
              >
                Discard
              </Button>
              <Button
                className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-3"
                onClick={async () => {
                  const success = await handleSave();
                  if (success) {
                    setShowExitConfirm(false);
                    router.push("/jobs");
                  }
                }}
              >
                Save & Exit
              </Button>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={showDeliveryConfirm}
        onOpenChange={setShowDeliveryConfirm}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              Mark as Paid?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This job is being marked as **Delivered** but the invoice is
              currently **Unpaid**. Would you like to set the payment status to
              **Paid** as well?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-border text-foreground hover:bg-secondary"
              onClick={() => setShowDeliveryConfirm(false)}
            >
              Cancel
            </AlertDialogCancel>
            <div className="flex flex-col-reverse sm:flex-row flex-1 sm:justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-border text-foreground hover:bg-secondary h-9 rounded-md px-3"
                onClick={() => {
                  if (pendingJobStatus) setCurrentStatus(pendingJobStatus);
                  setShowDeliveryConfirm(false);
                }}
              >
                Keep Unpaid
              </Button>
              <AlertDialogAction
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => {
                  setInvoiceStatus("PAID");
                  if (pendingJobStatus) setCurrentStatus(pendingJobStatus);
                  setShowDeliveryConfirm(false);
                }}
              >
                Set as Paid
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </WorkshopLayout>
  );
}
