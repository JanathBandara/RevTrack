import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Customer, Vehicle } from "@/lib/data";

export interface VehicleWithCustomer extends Vehicle {
    customer: Customer;
}

export function useVehicles() {
    const [vehicles, setVehicles] = useState<VehicleWithCustomer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchVehicles() {
            try {
                const { data, error } = await supabase
                    .from("vehicle")
                    .select("*, customer(*)")
                    .order("reg_number", { ascending: true });

                if (error) {
                    throw error;
                }

                setVehicles(data as any[]);
            } catch (err: any) {
                console.error("Error fetching vehicles:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        fetchVehicles();
    }, []);

    return { vehicles, loading, error };
}
