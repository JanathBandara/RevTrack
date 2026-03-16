import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch {
                        // The `setAll` method was called from a Server Component.
                    }
                },
            },
        },
    );
}

export async function getWorkshopContext() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    // Fetch profile to get workshop_id
    const { data: profile } = await supabase
        .from("profiles")
        .select("workshop_id")
        .eq("id", user.id)
        .single();

    if (!profile) return null;

    // Fetch workshop settings using the bigint workshop_id
    const { data: settings } = await supabase
        .from("workshop_settings")
        .select("*")
        .eq("workshop_id", profile.workshop_id)
        .single();

    return {
        user,
        profile,
        settings,
    };
}
