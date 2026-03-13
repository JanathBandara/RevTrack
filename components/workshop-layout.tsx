"use client";

import React from "react"
import { WorkshopSidebar } from "@/components/workshop-sidebar"
import { useWorkshopSettings } from "@/hooks/useWorkshopSettings"

interface WorkshopLayoutProps {
  children: React.ReactNode;
  workshopSettings?: any; // Allow passing from server component
}

export function WorkshopLayout({ children, workshopSettings }: WorkshopLayoutProps) {
  const { settings: clientSettings } = useWorkshopSettings();
  const effectiveSettings = workshopSettings || clientSettings;

  return (
    <div className="flex min-h-screen bg-background">
      <WorkshopSidebar workshopSettings={effectiveSettings} />
      <main className="flex-1 overflow-auto">
        <div className="container max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-8 pt-16 md:pt-8">
          {children}
        </div>
      </main>
    </div>
  )
}
