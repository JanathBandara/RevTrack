"use client";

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
                // 1. Get authenticated user
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    setLoading(false);
                    return;
                }

                // 2. Fetch profile to get workshop_id
                const { data: profile } = await supabase
                    .from("profiles")
                    .select("workshop_id")
                    .eq("id", user.id)
                    .single();

                if (!profile || !profile.workshop_id) {
                    setLoading(false);
                    return;
                }

                // 3. Fetch vehicles filtered by workshop_id
                const { data, error } = await supabase
                    .from("vehicle")
                    .select("*, customer(*)")
                    .eq("workshop_id", profile.workshop_id)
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
