"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  console.log("AuthGuard State:", { loading, authorized, pathname });

  const isPublicRoute = useCallback((path: string) => {
    return (
      path === "/login" ||
      path === "/reset-password" ||
      path === "/onboarding" ||
      path.startsWith("/auth") ||
      path.startsWith("/public")
    );
  }, []);

  useEffect(() => {
    let isMounted = true;

    // 1. Loading Cap: Ensure spinner doesn't hang more than 500ms
    const timer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 500);

    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (isMounted) {
        // Root path is always authorized as the dashboard
        const isAuthorized = !!session || isPublicRoute(pathname) || pathname === "/";
        setAuthorized(isAuthorized);
        setLoading(false);
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          const isAuthorized = !!session || isPublicRoute(pathname) || pathname === "/";
          setAuthorized(isAuthorized);
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [pathname, isPublicRoute]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium animate-pulse text-muted-foreground">
            Authenticating...
          </p>
        </div>
      </div>
    );
  }

  // Smart Fallback: Ensures content renders if loading is done, even if auth hasn't flipped yet.
  // This prevents white screens while trusting middleware to handle redirects.
  if (isPublicRoute(pathname) || authorized || !loading) {
    return <>{children}</>;
  }

  return null;
}
