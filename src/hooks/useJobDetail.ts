"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Customer, Invoice, InvoiceItem, Job, Vehicle } from "@/lib/data";

export interface JobDetail extends Job {
    vehicle: Vehicle & {
        customer: Customer;
    };
    invoice: (Invoice & {
        invoice_items: InvoiceItem[];
    })[];
    // Supabase returns an array for one-to-many, even if we expect single invoice
}

export function useJobDetail(id: string) {
    const [job, setJob] = useState<JobDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchJob = useCallback(async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from("job")
                .select(
                    "*, vehicle(*, customer(*)), invoice(*, invoice_items(*))",
                )
                .eq("id", id)
                .single();

            if (error) {
                throw error;
            }

            setJob(data as any);
        } catch (err: any) {
            console.error("Error fetching job:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            fetchJob();
        }
    }, [id, fetchJob]);

    return { job, loading, error, refreshJob: fetchJob };
}
