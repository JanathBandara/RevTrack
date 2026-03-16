import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
            global: {
                // Ensure middleware always fetches fresh data from DB, not from Next.js fetch cache
                fetch: (url, options) => {
                    return fetch(url, { ...options, cache: "no-store" });
                },
            },
        },
    );

    // IMPORTANT: Do not remove this user check. This enables session refreshing.
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const isAuthPage = request.nextUrl.pathname.startsWith("/login") ||
        request.nextUrl.pathname.startsWith("/auth");
    const isOnboardingPage = request.nextUrl.pathname.startsWith("/onboarding");

    if (!user && !isAuthPage) {
        // no user, potentially respond by redirecting the user to the login page
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
    }

    if (user && !isAuthPage && !isOnboardingPage) {
        // Check if user has a workshop_id in their profile
        const { data: profile } = await supabase
            .from("profiles")
            .select("workshop_id")
            .eq("id", user.id)
            .single();

        let redirectPath = request.nextUrl.pathname;
        if (!profile) {
            redirectPath = "/login";
        } else if (!profile.workshop_id) {
            redirectPath = "/onboarding";
        }

        console.log(`User: ${user.email}, WorkshopID: ${profile?.workshop_id ?? "NULL"}, Redirecting to: ${redirectPath}`);

        if (!profile) {
            // Strict Profile Check: If public signups are disabled, only whitelisted users with profiles should access.
            // If they somehow authenticated but lack a profile, immediately sign them out and reject.
            await supabase.auth.signOut();
            
            const url = request.nextUrl.clone();
            url.pathname = "/login";
            url.searchParams.set("error", "unauthorized");
            return NextResponse.redirect(url);
        }

        if (!profile.workshop_id) {
            const url = request.nextUrl.clone();
            url.pathname = "/onboarding";
            return NextResponse.redirect(url);
        }
    }

    return supabaseResponse;
}
