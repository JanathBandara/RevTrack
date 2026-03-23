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
    const isPublicRoute = request.nextUrl.pathname.startsWith("/public");

    if (!user && !isAuthPage && !isPublicRoute) {
        // no user, potentially respond by redirecting the user to the login page
        const url = request.nextUrl.clone();
        url.pathname = "/login";
        
        const redirectResponse = NextResponse.redirect(url);
        supabaseResponse.cookies.getAll().forEach((cookie) => {
            redirectResponse.cookies.set(cookie.name, cookie.value);
        });
        return redirectResponse;
    }

    if (user && !isAuthPage && !isPublicRoute) {
        // Fetch user's profile
        const { data: profile } = await supabase
            .from("profiles")
            .select("workshop_id")
            .eq("id", user.id)
            .single();

        if (!profile) {
            // Uninvited User: Authenticated via provider but not whitelisted in DB
            console.log(`User: ${user.email}, NO PROFILE, Redirecting to: /login?error=access_denied`);
            await supabase.auth.signOut();
            
            const url = request.nextUrl.clone();
            url.pathname = "/login";
            url.searchParams.set("error", "access_denied");
            
            const redirectResponse = NextResponse.redirect(url);
            
            // Explicitly delete any Supabase auth cookies in the new response
            request.cookies.getAll().forEach(cookie => {
                if (cookie.name.startsWith('sb-')) {
                    redirectResponse.cookies.delete(cookie.name);
                }
            });
            
            // Copy any freshly mutated cookies from supabaseResponse (e.g. max-age=0 from signOut)
            supabaseResponse.cookies.getAll().forEach((cookie) => {
                redirectResponse.cookies.set(cookie.name, cookie.value);
            });
            
            return redirectResponse;
        }

        if (!profile.workshop_id && !isOnboardingPage) {
            // Invited User, incomplete setup
            console.log(`User: ${user.email}, WorkshopID: NULL, Redirecting to: /onboarding`);
            const url = request.nextUrl.clone();
            url.pathname = "/onboarding";
            
            const redirectResponse = NextResponse.redirect(url);
            supabaseResponse.cookies.getAll().forEach((cookie) => {
                redirectResponse.cookies.set(cookie.name, cookie.value);
            });
            return redirectResponse;
        }
    }

    return supabaseResponse;
}
