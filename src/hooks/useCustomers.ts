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
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching customers:", error);
      } else {
        setCustomers(data as any);
      }
      setLoading(false);
    }

    fetchCustomers();
  }, []);

  return { customers, loading };
}
