export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { InvoiceComponent } from "@/components/invoice-component";
import { PublicInvoiceControls } from "@/components/public-invoice-controls";

export default async function PublicInvoicePage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  const supabase = createAdminClient();

  // Fetch Job details including vehicle, customer, and invoice
  // We use the admin client here to bypass RLS for this specific public share link
  const { data: job, error } = await supabase
    .from("job")
    .select("*, vehicle(*, customer(*)), invoice(*, invoice_items(*))")
    .eq("id", id)
    .single();

  if (error || !job) {
    console.error("Public access error or job not found:", error);
    notFound();
  }

  // Fetch Workshop settings
  const { data: workshop } = await supabase
    .from("workshop_settings")
    .select("*")
    .eq("workshop_id", job.workshop_id)
    .single();

  const customer = (job.vehicle as any)?.customer;
  const vehicle = job.vehicle as any;
  const invoice = (job.invoice as any)?.[0];
  const invoiceItems = invoice?.invoice_items || [];
  const discountAmount = invoice?.discount_amount || 0;

  return (
    <div className="light min-h-screen bg-slate-100 text-slate-900 py-8 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0 print:m-0">
      <PublicInvoiceControls
        jobNumber={job.job_number}
        workshopName={workshop?.shop_name || "Workshop"}
        vehicleReg={vehicle?.reg_number || ""}
      />

      <div className="w-full overflow-x-auto overflow-y-hidden pb-8">
        <div className="min-w-[800px] md:min-w-full">
          <div className="max-w-[794px] mx-auto bg-white shadow-xl min-h-[1123px] p-6 md:p-12 print:shadow-none print:w-full print:max-w-none print:p-0">
            <InvoiceComponent
              job={job as any}
              customer={customer}
              vehicle={vehicle}
              invoiceItems={invoiceItems}
              discountAmount={discountAmount}
              workshop={workshop}
            />
          </div>
        </div>
      </div>

      <div className="max-w-[794px] mx-auto mt-8 text-center text-slate-500/60 text-xs tracking-tight print:hidden">
        <p>
          © {new Date().getFullYear()}{" "}
          {workshop?.shop_name || "Workshop"}. All rights reserved.
        </p>
        <p className="mt-1 font-medium italic opacity-80">
          RevTrack | Powered by Nexum Technologies
        </p>
      </div>
    </div>
  );
}
