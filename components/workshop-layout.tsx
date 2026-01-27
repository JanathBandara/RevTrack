"use client"

import React from "react"

import { WorkshopSidebar } from "@/components/workshop-sidebar"

export function WorkshopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <WorkshopSidebar />
      <main className="flex-1 overflow-auto">
        <div className="container max-w-7xl mx-auto px-4 py-6 md:px-6 md:py-8 pt-16 md:pt-8">
          {children}
        </div>
      </main>
    </div>
  )
}
