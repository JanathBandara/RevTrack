"use client";

import React from "react";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import type { Customer, InvoiceItem, Job, Vehicle } from "@/lib/data";

interface InvoiceComponentProps {
  job: Job;
  customer?: Customer;
  vehicle?: Vehicle;
  invoiceItems: InvoiceItem[];
  discountAmount: number;
  workshop?: {
    shop_name?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    logo_url?: string | null;
    invoice_message?: string | null;
  } | null;
}

function formatDate(dateValue: string | Date | null | undefined): string {
  if (!dateValue) return "N/A";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return "Invalid Date";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function InvoiceComponent({
  job,
  customer,
  vehicle,
  invoiceItems,
  discountAmount,
  workshop,
}: InvoiceComponentProps) {
  const subtotal = invoiceItems.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0,
  );
  const total = Math.max(0, subtotal - discountAmount);
  
  const partsTotal = invoiceItems
    .filter((item) => item.type === "PART")
    .reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  const laborTotal = invoiceItems
    .filter((item) => item.type === "LABOR")
    .reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  return (
    <div className="text-black bg-white font-sans leading-snug p-4 md:p-8" style={{ color: '#000000', fontFamily: 'Inter, Helvetica, sans-serif', lineHeight: '1.2' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { size: auto; margin: 0; }
          html, body { height: auto !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; }
          .print-hidden, .no-print { display: none !important; }
          footer, .footer-section { break-inside: avoid; break-after: avoid; break-before: avoid; }
        }
      `}} />
      <div className="max-w-4xl mx-auto">
        {/* Header Branding */}
        <div className="flex flex-col md:flex-row md:justify-between items-start mb-6 border-b-[0.5pt] border-black pb-4">
          <div className="flex items-center gap-4">
            {workshop?.logo_url && (
              <img 
                src={workshop.logo_url} 
                alt={workshop.shop_name || "Logo"} 
                className="h-10 w-10 md:h-12 md:w-12 object-contain"
              />
            )}
            <div>
              <h1 className="text-[16pt] md:text-[20pt] font-bold uppercase tracking-tight leading-none mb-1">
                {workshop?.shop_name || "Workshop Invoice"}
              </h1>
              <p className="text-[7pt] md:text-[8pt] text-gray-500 uppercase tracking-widest font-semibold">Workshop Invoice</p>
            </div>
          </div>
          <div className="text-left md:text-right mt-4 md:mt-0">
            <h2 className="text-[12pt] md:text-[14pt] font-black uppercase tracking-tighter text-gray-300">Official Invoice</h2>
            {workshop?.phone && <p className="text-[8pt] text-gray-500 mt-1">{workshop.phone}</p>}
            {workshop?.address && <p className="text-[8pt] text-gray-500">{workshop.address}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 mb-6 text-[11pt]">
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

        <div className="overflow-x-auto w-full mb-4">
          <table className="w-full text-[11pt] border-collapse min-w-[600px] md:min-w-0">
            <thead>
              <tr className="border-y-[0.5pt] border-black">
                <th className="text-left py-2 px-2 font-bold uppercase text-[8pt]">Description</th>
                <th className="text-center py-2 px-2 font-bold uppercase text-[8pt] w-20 whitespace-nowrap">Type</th>
                <th className="text-center py-2 px-2 font-bold uppercase text-[8pt] w-12 whitespace-nowrap">Qty</th>
                <th className="text-right py-2 px-2 font-bold uppercase text-[8pt] w-28 whitespace-nowrap">Unit Price</th>
                <th className="text-right py-2 px-2 font-bold uppercase text-[8pt] w-28 whitespace-nowrap">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y-[0.2pt] divide-black/10">
              {invoiceItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 px-2 align-top break-words min-w-[200px]">{item.description}</td>
                  <td className="text-center py-2.5 px-2 align-top text-[9pt] uppercase text-gray-500 whitespace-nowrap">{item.type}</td>
                  <td className="text-center py-2.5 px-2 align-top whitespace-nowrap">{formatNumber(item.quantity)}</td>
                  <td className="text-right py-2.5 px-2 align-top whitespace-nowrap">
                    {formatCurrency(item.unit_price)}
                  </td>
                  <td className="text-right py-2.5 px-2 align-top font-medium whitespace-nowrap">
                    {formatCurrency(item.quantity * item.unit_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-2" style={{ breakInside: 'avoid' }}>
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
                <span className="text-[15pt] font-black tracking-tight">{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-black/5 text-center footer-section" style={{ breakInside: 'avoid' }}>
          <p className="text-[9pt] font-bold mb-1 uppercase tracking-wider">Thank you for trusting {workshop?.shop_name || "us"}!</p>
          <p className="text-[8pt] text-gray-500 max-w-lg mx-auto leading-normal">
            {workshop?.invoice_message || "All parts are subject to workshop warranty. We appreciate your business and hope to see you again for your next service."}
          </p>
          
          <footer className="mt-10 text-[8pt] text-gray-400 font-light italic">
            RevTrack by Nexum Technologies — Tracking every rev of the business
          </footer>
        </div>
      </div>
    </div>
  );
}
