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
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [updateActivity]);

  useEffect(() => {
    async function checkAuth() {
      // 1. If we are on the reset page, STOP everything else.
      // Just let the page render.
      if (pathname === "/reset-password") {
        setAuthorized(true);
        setLoading(false);
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();

        // 2. Check for recovery token in URL
        const hash = window.location.hash;
        if (hash && hash.includes("type=recovery")) {
          setAuthorized(true);
          setLoading(false);
          return;
        }

        if (isPublicRoute(pathname)) {
          setAuthorized(true);
          setLoading(false);
          return;
        }

        if (!session) {
          router.push("/login");
          setLoading(false);
          return;
        }

        // Session exists, check inactivity timeout
        const lastActive = localStorage.getItem(LAST_ACTIVE_KEY);
        const now = Date.now();

        if (lastActive) {
          const timeElapsed = now - parseInt(lastActive, 10);
          if (timeElapsed > SESSION_TIMEOUT_MS) {
            console.log("Session timed out due to 24h inactivity");
            await logout();
            return;
          }
        }

        // Update activity on successful auth check
        updateActivity();
        setAuthorized(true);
      } catch (error) {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // Aggressive check: check both the variable AND the actual window URL
        if (pathname === "/reset-password" || window.location.pathname === "/reset-password") {
          return;
        }

        if (event === "SIGNED_IN" && session) {
          // Only authorize if NOT on a public route (this avoids unwanted redirects/flashes)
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
        }
      },
    );

    return () => subscription.unsubscribe();
  }, [pathname, router, isPublicRoute, logout, updateActivity]);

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
