"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface WorkshopSettings {
    id: number;
    workshop_id: number;
    shop_name: string;
    logo_url: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    invoice_message?: string | null;
    tax_rate?: number | null;
    created_at?: string;
}

export function useWorkshopSettings() {
    const [settings, setSettings] = useState<WorkshopSettings | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchSettings() {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    setLoading(false);
                    return;
                }

                // Get profile
                const { data: profile } = await supabase
                    .from("profiles")
                    .select("workshop_id")
                    .eq("id", user.id)
                    .single();

                if (!profile) {
                    setLoading(false);
                    return;
                }

                // Get settings
                const { data: workshopSettings } = await supabase
                    .from("workshop_settings")
                    .select("*")
                    .eq("workshop_id", profile.workshop_id)
                    .single();

                setSettings(workshopSettings as unknown as WorkshopSettings);
            } catch (error) {
                console.error("Error fetching workshop settings:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchSettings();
    }, []);

    return { settings, loading };
}
