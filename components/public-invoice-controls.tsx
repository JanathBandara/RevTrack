"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export function PublicInvoiceControls({ 
  jobNumber, 
  workshopName, 
  vehicleReg 
}: { 
  jobNumber: string;
  workshopName: string;
  vehicleReg: string;
}) {
  const handleDownload = () => {
    // Smart file naming for PDF
    const originalTitle = document.title;
    const safeWorkshop = workshopName.replace(/\s+/g, '_');
    const safeReg = vehicleReg.replace(/\s+/g, '_');
    document.title = `Invoice_${jobNumber}_${safeWorkshop}_${safeReg}`;
    
    window.print();
    
    // Restore title
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  return (
    <div className="max-w-[794px] mx-auto mb-4 flex justify-between items-center print:hidden sticky top-0 z-50 bg-slate-100 py-4 px-2 -mx-2 sm:mx-auto">
      <h1 className="text-xl font-bold text-slate-900 tracking-tight truncate mr-2">Invoice {jobNumber}</h1>
      <Button 
        onClick={handleDownload}
        className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-md transition-all active:scale-95 shrink-0"
      >
        <Download className="h-4 w-4" />
        <span className="hidden min-[480px]:inline">Download as PDF</span>
        <span className="min-[480px]:hidden">PDF</span>
      </Button>
    </div>
  );
}
