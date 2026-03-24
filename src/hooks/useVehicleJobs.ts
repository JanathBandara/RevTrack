"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Job } from "@/lib/data";

export interface JobWithInvoice extends Job {
    invoice: {
        total_amount: number;
        status: string;
    }[] | null;
}

export function useVehicleJobs(vehicleId: string | null) {
    const [jobs, setJobs] = useState<JobWithInvoice[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!vehicleId) {
            setJobs([]);
            return;
        }

        async function fetchVehicleJobs() {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from("job")
                    .select("*, invoice(total_amount, status)")
                    .eq("vehicle_id", vehicleId as string)
                    .neq("status", "CANCELLED")
                    .order("scheduled_date", { ascending: false });

                if (error) {
                    throw error;
                }

                setJobs(data as any[]);
            } catch (err: any) {
                console.error("Error fetching vehicle jobs:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchVehicleJobs();
    }, [vehicleId]);

    return { jobs, loading, error };
}
