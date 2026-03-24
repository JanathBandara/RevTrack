"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface CustomerWithDetails {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  vehicle: {
    id: string;
    make: string;
    model: string;
    year: number;
    reg_number: string;
    current_mileage: number | null;
    // We nest job inside vehicle because that is how the DB is connected
    job: {
      status: string;
    }[];
  }[];
}

export function useCustomers() {
  const [customers, setCustomers] = useState<CustomerWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
        async function fetchCustomers() {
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

                // 3. Fetch customers filtered by workshop_id
                const { data, error } = await supabase
                    .from("customer")
                    .select(`
                        *,
                        vehicle (
                            id,
                            make,
                            model,
                            year,
                            reg_number,
                            current_mileage,
                            job ( status ) 
                        )
                    `)
                    .eq("workshop_id", profile.workshop_id)
                    .order("created_at", { ascending: false });

                if (error) {
                    console.error("Error fetching customers:", error);
                } else {
                    setCustomers(data as any);
                }
            } catch (err: any) {
                console.error("Exception fetching customers:", err);
            } finally {
                setLoading(false);
            }
        }

    fetchCustomers();
  }, []);

  return { customers, loading };
}
