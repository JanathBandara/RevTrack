"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const SESSION_TIMEOUT_MS = 24 * 60 * 60 * 1000; // 24 hours
const LAST_ACTIVE_KEY = "revtrack_last_active";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const isPublicRoute = useCallback((path: string) => {
    return (
      path === "/login" ||
      path === "/reset-password" ||
      path === "/onboarding" ||
      path.startsWith("/auth") ||
      path.startsWith("/public")
    );
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem(LAST_ACTIVE_KEY);
    await supabase.auth.signOut();
    setAuthorized(false);
    router.push("/login");
  }, [router]);

  const updateActivity = useCallback(() => {
    localStorage.setItem(LAST_ACTIVE_KEY, Date.now().toString());
  }, []);

  useEffect(() => {
    // Add event listeners for user activity
    const events = [
      "mousedown",
      "keydown",
      "mousemove",
      "click",
      "scroll",
      "touchstart",
    ];
    events.forEach((event) => {
      window.addEventListener(event, updateActivity);
    });

    return () => {
      events.forEach((event) => {
        event && window.removeEventListener(event as any, updateActivity);
      });
    };
  }, [updateActivity]);

  useEffect(() => {
    // 1. Synchronous Public Check: Immediate resolution for public routes
    if (isPublicRoute(pathname)) {
      setAuthorized(true);
      setLoading(false);
      return;
    }

    let isMounted = true;
    
    // 2. Timeout Fallback: 5-second timer to prevent infinite spinner
    const fallbackTimer = setTimeout(async () => {
      if (isMounted && !authorized) {
        console.warn("Auth check taking too long, performing fallback check");
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.push("/login");
          setLoading(false);
        }
      }
    }, 5000);

    async function checkAuth() {
      try {
        // Double check if we already resolved to authorized while waiting
        if (!isMounted) return;

        // The Spinner Fix: Check if session already exists in the supabase client state before awaiting the promise
        // Note: We use a small optimization to avoid unnecessary awaits if session is already known
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        
        if (initialSession && pathname === "/") {
          setAuthorized(true);
          setLoading(false);
          return;
        }

        const { data: { session }, error: sessionError } = { data: { session: initialSession }, error: null };
        
        if (sessionError || !session) {
          // Check if this is a recovery or invite flow even if session is missing
          const hash = window.location.hash;
          if (hash && (hash.includes("type=recovery") || hash.includes("type=invite"))) {
             if (hash.includes("type=invite")) {
               router.push("/onboarding");
             }
             setAuthorized(true);
             setLoading(false);
             return;
          }
          
          router.push("/login");
          setLoading(false);
          return;
        }

        // 4. Profile & Onboarding Check (for authenticated users)
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('workshop_id')
          .single();

        if (profileError || !profile?.workshop_id) {
          if (pathname !== "/onboarding") {
            router.push("/onboarding");
            setLoading(false);
            return;
          }
        }

        // 5. Inactivity timeout (only for authenticated, onboarded users)
        const lastActive = localStorage.getItem(LAST_ACTIVE_KEY);
        const now = Date.now();

        if (lastActive) {
          try {
            const timeElapsed = now - parseInt(lastActive, 10);
            if (timeElapsed > SESSION_TIMEOUT_MS) {
              console.log("Session timed out due to 24h inactivity");
              await logout();
              return;
            }
          } catch (e) {
            console.error("Error parsing lastActive, treating as active:", e);
            // Treat as active if corrupted
          }
        }

        // 6. Final success: Update activity and authorize
        if (isMounted) {
          updateActivity();
          setAuthorized(true);
        }
      } catch (error) {
        console.error("Auth check error:", error);
        if (isMounted && !isPublicRoute(pathname)) {
          router.push("/login");
        }
      } finally {
        if (isMounted) {
          clearTimeout(fallbackTimer);
          setLoading(false);
        }
      }
    }

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMounted) return;

        const currentHash = window.location.hash;

        // Stop listener redirects for sensitive routes or invite flows
        if (
          pathname === "/reset-password" || 
          pathname === "/onboarding" ||
          currentHash.includes("type=recovery") ||
          currentHash.includes("type=invite")
        ) {
          return;
        }

        if (event === "SIGNED_IN" && session) {
          // Verify profile before authorizing dashboard access
          const { data: profile } = await supabase
            .from('profiles')
            .select('workshop_id')
            .single();

          if (!profile?.workshop_id) {
             router.push("/onboarding");
             setLoading(false);
             return;
          }

          // Only authorize if NOT on a public route
          if (!isPublicRoute(pathname)) {
            setAuthorized(true);
            setLoading(false);
          }
        }

        if (event === "SIGNED_OUT") {
          setAuthorized(false);
          if (!isPublicRoute(pathname)) {
            router.push("/login");
          }
          setLoading(false);
        }
      },
    );

    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
      subscription.unsubscribe();
    };
  }, [pathname, router, isPublicRoute, logout, updateActivity, authorized]);

  // Handle root redirect for unauthenticated users
  useEffect(() => {
    if (pathname === "/" && !loading && !authorized) {
      router.push("/login");
    }
  }, [pathname, loading, authorized, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent">
          </div>
          <p className="text-sm font-medium animate-pulse text-muted-foreground">
            Authenticating...
          </p>
        </div>
      </div>
    );
  }

  // If on a public route or authorized, show children
  if (isPublicRoute(pathname) || authorized) {
    return <>{children}</>;
  }

  // Fallback for unauthorized people who aren't on a public route
  return null;
}
