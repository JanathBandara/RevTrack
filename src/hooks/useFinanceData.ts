import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useFinanceData() {
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchFinanceData() {
            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from("job")
                    .select(
                        "*, vehicle(reg_number, make, model, customer(name)), invoice(*, invoice_items(*))",
                    )
                    .order("created_at", { ascending: false });

                if (error) throw error;

                setJobs(data || []);
            } catch (err: any) {
                console.error("Error fetching finance data:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchFinanceData();
    }, []);

    return { jobs, loading, error };
}
