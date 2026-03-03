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
                    .select(`
            *,
            vehicle (*),
            invoice (
              *,
              invoice_items (*)
            )
          `)
                    .order("created_at", { ascending: false });

                if (error) throw error;

                // Flatten some data if needed for easier use in components
                const formattedData = (data as any[]).map((job) => {
                    // Supabase returns invoice as an array or single object depending on relation
                    // In this case it's usually 1:1 but select returns array sometimes
                    const invoice = Array.isArray(job.invoice)
                        ? job.invoice[0]
                        : job.invoice;
                    const invoiceItems = invoice?.invoice_items || [];

                    return {
                        ...job,
                        invoice,
                        invoiceItems,
                    };
                });

                setJobs(formattedData);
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
