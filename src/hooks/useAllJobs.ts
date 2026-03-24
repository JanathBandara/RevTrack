"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Customer, Job, Vehicle } from "@/lib/data";

export interface JobWithDetails extends Job {
    vehicle: Vehicle & {
        customer: Customer;
    };
    customer?: Customer; // For compatibility with existing components if they expect distinct customer
}

export function useAllJobs() {
    const [jobs, setJobs] = useState<JobWithDetails[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchJobs() {
            try {
                const { data, error } = await supabase
                    .from("job")
                    .select("*, vehicle(*, customer(*)), invoice(*)")
                    .order("created_at", { ascending: false });

                if (error) {
                    throw error;
                }

                // Map the data to ensure structure matches what components expect
                // The query returns vehicle with nested customer.
                // We might want to flatten it or just ensure types match.
                const formattedJobs = (data as any[]).map((job) => ({
                    ...job,
                    customer: job.vehicle?.customer, // Convenience for components needing direct customer access
                }));

                setJobs(formattedJobs);
            } catch (err: any) {
                console.error("Error fetching jobs:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchJobs();
    }, []);

    return { jobs, loading, error };
}
