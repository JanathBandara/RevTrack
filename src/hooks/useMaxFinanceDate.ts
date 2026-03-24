"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

interface MaxDate {
  month: number;
  year: number;
}

export function useMaxFinanceDate() {
  const [maxDate, setMaxDate] = useState<MaxDate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMaxDate() {
      try {
        setLoading(true);
        
        // 1. Get latest invoice paid_at
        const { data: invData } = await supabase
          .from("invoice")
          .select("paid_at")
          .not("paid_at", "is", null)
          .order("paid_at", { ascending: false })
          .limit(1) as any;

        // 2. Get latest job completed_date
        const { data: jobData } = await supabase
          .from("job")
          .select("completed_date")
          .not("completed_date", "is", null)
          .order("completed_date", { ascending: false })
          .limit(1);

        const dates: Date[] = [];
        if (invData?.[0]?.paid_at) dates.push(new Date(invData[0].paid_at));
        if (jobData?.[0]?.completed_date) dates.push(new Date(jobData[0].completed_date));

        if (dates.length > 0) {
          const latest = new Date(Math.max(...dates.map(d => d.getTime())));
          setMaxDate({
            month: latest.getMonth(),
            year: latest.getFullYear()
          });
        } else {
          // Fallback to current month if no data exists
          const now = new Date();
          setMaxDate({
            month: now.getMonth(),
            year: now.getFullYear()
          });
        }
      } catch (err) {
        console.error("Error fetching max finance date:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchMaxDate();
  }, []);

  return { maxDate, loading };
}
