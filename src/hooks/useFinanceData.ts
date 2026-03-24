"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useFinanceData(month?: number, year?: number) {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchFinanceData() {
            try {
                setLoading(true);
                
                let query = supabase
                    .from("job")
                    .select(
                        "*, vehicle(reg_number, make, model, customer(name)), invoice(*, invoice_items(*))",
                    );

                if (month !== undefined && year !== undefined) {
                    const startOfMonth = new Date(year, month, 1).toISOString();
                    const endOfMonth = new Date(year, month + 1, 1).toISOString();
                    
                    // Fetch jobs created in the month OR paid in the month
                    // Note: Supabase doesn't easily support cross-table OR in a single query for simple selects with relationships like this
                    // So we fetch both and merge
                    const [paidJobs, completedJobs, createdJobs] = await Promise.all([
                        supabase
                            .from("job")
                            .select("*, vehicle(reg_number, make, model, customer(name)), invoice!inner(*, invoice_items(*))")
                            .gte("invoice.paid_at", startOfMonth)
                            .lt("invoice.paid_at", endOfMonth),
                        supabase
                            .from("job")
                            .select("*, vehicle(reg_number, make, model, customer(name)), invoice(*, invoice_items(*))")
                            .gte("completed_date", startOfMonth)
                            .lt("completed_date", endOfMonth),
                        supabase
                            .from("job")
                            .select("*, vehicle(reg_number, make, model, customer(name)), invoice(*, invoice_items(*))")
                            .gte("created_at", startOfMonth)
                            .lt("created_at", endOfMonth)
                    ]);

                    if (paidJobs.error) throw paidJobs.error;
                    if (completedJobs.error) throw completedJobs.error;
                    if (createdJobs.error) throw createdJobs.error;

                    // Merge and deduplicate
                    const allJobsIds = new Set();
                    const mergedJobs = [
                        ...(paidJobs.data || []),
                        ...(completedJobs.data || []),
                        ...(createdJobs.data || [])
                    ].filter(job => {
                        if (allJobsIds.has(job.id)) return false;
                        allJobsIds.add(job.id);
                        return true;
                    });

                    setJobs(mergedJobs);
                } else {
                    const { data, error } = await query
                        .order("created_at", { ascending: false });

                    if (error) throw error;
                    setJobs(data || []);
                }
            } catch (err: any) {
                console.error("Error fetching finance data:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchFinanceData();
    }, [month, year]);

    return { jobs, loading, error };
}
