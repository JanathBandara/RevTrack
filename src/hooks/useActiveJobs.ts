"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Database } from "@/types/database";

// Helper type to make the code cleaner
type JobWithDetails = Database["public"]["Tables"]["job"]["Row"] & {
  vehicle: {
    reg_number: string;
    make: string;
    model: string;
    customer: {
      name: string;
    };
  };
  customer?: {
    name: string;
  };
  invoice: {
    total_amount: number | null;
    status: string;
  }[];
};

export function useActiveJobs() {
  const [jobs, setJobs] = useState<JobWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchJobs() {
      // Fetch jobs that are NOT completed or delivered
      const { data, error } = await supabase
        .from("job")
        .select(
          "*, vehicle(reg_number, make, model, customer(name)), invoice(total_amount, status)",
        )
        .not("status", "in", '("COMPLETED","DELIVERED","CANCELLED")')
        .order("scheduled_date", { ascending: true });

      if (error) {
        console.error("Error fetching jobs:", error);
      } else {
        // Map data to flatten customer for compatibility
        const formattedJobs = (data as any[]).map((job) => ({
          ...job,
          customer: job.vehicle?.customer,
        }));
        setJobs(formattedJobs);
      }
      setLoading(false);
    }

    fetchJobs();
  }, []);

  return { jobs, loading };
}
