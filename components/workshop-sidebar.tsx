"use client";

import React from "react";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUIStore } from "@/lib/store/ui-store";
import {
  Banknote,
  Calendar,
  Car,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface WorkshopSidebarProps {
  workshopSettings?: {
    shop_name?: string;
    logo_url?: string;
    address?: string;
    phone?: string;
    email?: string;
  } | null;
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Active Jobs", icon: Wrench },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/vehicle-history", label: "Vehicle History", icon: Car },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/finances", label: "Finances", icon: Banknote },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLink({
  href,
  label,
  icon: Icon,
  isActive,
  collapsed,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  collapsed?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200",
        "hover:bg-sidebar-accent",
        isActive
          ? "bg-primary/10 text-primary border-l-2 border-primary"
          : "text-sidebar-foreground/70 hover:text-sidebar-foreground",
        collapsed && "justify-center px-2",
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0", isActive && "text-primary")} />
      {!collapsed && <span className="font-medium text-sm">{label}</span>}
    </Link>
  );
}

function SidebarContent({
  collapsed,
  onNavigate,
  workshopSettings,
  userEmail,
}: {
  collapsed?: boolean;
  onNavigate?: (e: React.MouseEvent, href: string) => void;
  workshopSettings?: WorkshopSidebarProps["workshopSettings"];
  userEmail?: string | null;
}) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-5 border-b border-sidebar-border",
          collapsed && "justify-center px-2",
        )}
      >
        <div className="flex items-center justify-center h-9 w-9 rounded-md bg-primary">
          <Wrench className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex flex-col">
            <span className="font-bold text-sidebar-foreground tracking-tight">
              RevTrack <span className="text-[10px] font-normal opacity-70">by Nexum</span>
            </span>
            <span className="text-[10px] text-sidebar-foreground/50 uppercase tracking-wider">
              Professional Workshop Management
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            isActive={pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href))}
            collapsed={collapsed}
            onClick={(e) => onNavigate?.(e, item.href)}
          />
        ))}
      </nav>

      {/* Logout Button */}
      <div className="px-3 pb-3 mt-auto">
        <Button
          variant="ghost"
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = "/login";
          }}
          className={cn(
            "w-full flex items-center gap-3 justify-start text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 transition-colors",
            collapsed && "justify-center px-2",
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span className="font-medium text-sm">Log Out</span>}
        </Button>
      </div>

      {/* Footer */}
      <div
        className={cn(
          "px-4 py-4 border-t border-sidebar-border mt-0",
          collapsed && "px-2",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3",
            collapsed && "justify-center",
          )}
        >
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
            {workshopSettings?.logo_url ? (
              <img 
                src={workshopSettings.logo_url} 
                alt={workshopSettings?.shop_name || "Logo"} 
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-semibold text-secondary-foreground">
                {(workshopSettings?.shop_name || "RevTrack").substring(0, 3)
                  .toUpperCase()}
              </span>
            )}
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-medium text-sidebar-foreground">
                {workshopSettings?.shop_name || "RevTrack"}
              </span>
              <span className="text-xs text-sidebar-foreground/50">
                {userEmail || "Tracking every rev of the business"}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function WorkshopSidebar({ workshopSettings }: WorkshopSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  
  // Navigation Guard State
  const router = useRouter();
  const { isSettingsDirty, setIsSettingsDirty } = useUIStore();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const handleNavigate = (e: React.MouseEvent, href: string) => {
    if (isSettingsDirty) {
      e.preventDefault();
      setPendingHref(href);
      setShowConfirmModal(true);
    } else {
      setMobileOpen(false);
      // Let the Link handle navigation if not dirty
    }
  };

  const confirmNavigation = () => {
    if (pendingHref) {
      setIsSettingsDirty(false);
      setMobileOpen(false);
      router.push(pendingHref);
    }
    setShowConfirmModal(false);
    setPendingHref(null);
  };

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) {
        setUserEmail(user.email);
      }
    });
  }, []);

  return (
    <>
      {/* Mobile Trigger */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden fixed top-3 left-3 z-50 bg-card/80 backdrop-blur-sm border border-border print:hidden"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="w-64 p-0 bg-sidebar border-r border-sidebar-border"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation Menu</SheetTitle>
            <SheetDescription>
              Workshop management navigation links
            </SheetDescription>
          </SheetHeader>
          <SidebarContent
            onNavigate={handleNavigate}
            workshopSettings={workshopSettings}
            userEmail={userEmail}
          />
        </SheetContent>
      </Sheet>

      {/* Navigation Guard Modal */}
      <AlertDialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes in your settings. Are you sure you want to leave? Your changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingHref(null)}>
              Stay Here
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmNavigation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Discard & Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 print:hidden",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <SidebarContent 
          collapsed={collapsed} 
          onNavigate={handleNavigate}
          workshopSettings={workshopSettings} 
          userEmail={userEmail}
        />

        {/* Collapse Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-7 h-6 w-6 rounded-full bg-card border border-border shadow-sm hover:bg-accent"
        >
          <ChevronLeft
            className={cn(
              "h-3 w-3 transition-transform duration-300",
              collapsed && "rotate-180",
            )}
          />
          <span className="sr-only">Toggle sidebar</span>
        </Button>
      </aside>
    </>
  );
}
