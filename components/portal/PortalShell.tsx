"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
  Heart,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { usePortal } from "@/components/portal/PortalContext";

const STUDENT_SIDEBAR_LINKS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "My Profile", href: "/profile", icon: User },
  { label: "Residency", href: "/residency", icon: Building2 },
  {
    label: "Roommate Preferences",
    href: "/preferences",
    icon: SlidersHorizontal,
  },
  { label: "Find Roommates", href: "/find-roommates", icon: Search },
  { label: "My Matches", href: "/matches", icon: Heart },
  { label: "My Requests", href: "/requests", icon: Inbox },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

const WARDEN_SIDEBAR_LINKS = [
  { label: "Warden & Staff Console", href: "/staff", icon: ShieldCheck },
  { label: "Residency", href: "/residency", icon: Building2 },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

interface PortalShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function PortalShell({
  title,
  subtitle,
  actions,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    profile,
    favouriteIds,
    requests,
    role,
    isAuthenticated,
    isAuthResolved,
    signOut,
  } = usePortal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    if (isAuthResolved && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthResolved, isAuthenticated, router]);

  if (!isAuthResolved || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f3fb] p-6">
        <div className="flex items-center gap-2.5 rounded-xl border border-purple-200/80 bg-white px-5 py-3.5 text-xs font-semibold text-purple-900 shadow-xs">
          <Loader2 className="h-4 w-4 animate-spin text-purple-700" />
          <span>
            {!isAuthResolved
              ? "Verifying session..."
              : "Redirecting to sign in..."}
          </span>
        </div>
      </div>
    );
  }

  const pendingRequestCount = requests.filter(
    (r) => r.status === "Pending"
  ).length;
  const sidebarLinks =
    role === "warden" ? WARDEN_SIDEBAR_LINKS : STUDENT_SIDEBAR_LINKS;

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f3fb] text-slate-950 print:bg-white">
      {/* University Portal Top Bar */}
      <header className="sticky top-0 z-40 border-b border-purple-200/70 bg-white/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close portal menu" : "Open portal menu"}
              className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-xl border border-purple-100 bg-purple-50/70 text-purple-900 transition-colors hover:bg-purple-100 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>

            <BrandLogo size="sm" />
          </div>

          {/* Student Profile Menu */}
          <div className="relative flex items-center gap-2">
            {role === "warden" && (
              <Link
                href="/staff"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-bold text-purple-900 ring-1 ring-purple-300/80 transition hover:opacity-90"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-purple-700" />
                <span>Warden Mode</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              className="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-purple-200/80 bg-[#faf8ff] px-2 py-1 text-left transition-colors hover:border-purple-300 hover:bg-purple-50"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-700 text-[11px] font-bold text-white">
                {profile.initials}
              </span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-xs font-semibold text-slate-900">
                  {profile.name}
                </span>
                <span className="block text-[10px] font-medium text-slate-500">
                  {profile.studentId}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {profileMenuOpen && (
              <div className="animate-drawer absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-purple-200/80 bg-white p-2 shadow-xl shadow-purple-950/10">
                <div className="border-b border-purple-100 px-3 py-2.5">
                  <p className="text-xs font-bold text-slate-900">
                    {profile.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {profile.email}
                  </p>
                  {role === "warden" ? (
                    <Link
                      href="/staff"
                      onClick={() => setProfileMenuOpen(false)}
                      className="mt-1.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-900 ring-1 ring-purple-300/70 transition hover:opacity-90"
                    >
                      <ShieldCheck className="h-3 w-3 text-purple-700" />
                      <span>Warden Mode · Open Staff</span>
                    </Link>
                  ) : (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-800">
                      Authenticated Student
                    </span>
                  )}
                </div>
                <div className="mt-1 space-y-0.5">
                  {role === "warden" ? (
                    <Link
                      href="/staff"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-purple-700" />
                      Warden &amp; Staff Console
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/profile"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                      >
                        <User className="h-3.5 w-3.5 text-purple-700" />
                        My Profile
                      </Link>
                      <Link
                        href="/preferences"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5 text-purple-700" />
                        Roommate Preferences
                      </Link>
                    </>
                  )}
                  <Link
                    href="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                  >
                    <Settings className="h-3.5 w-3.5 text-purple-700" />
                    Portal Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      void signOut();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-t border-purple-100 px-3 py-2 pt-2.5 text-left text-xs font-medium text-slate-600 hover:bg-purple-50 hover:text-purple-900"
                  >
                    <LogOut className="h-3.5 w-3.5 text-slate-500" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Drawer Navigation (Sidebar Items) */}
        {mobileMenuOpen && (
          <div className="animate-drawer relative z-50 border-t border-purple-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
            <nav
              aria-label="Mobile Portal Sidebar"
              className="grid grid-cols-1 gap-1 sm:grid-cols-2"
            >
              {sidebarLinks.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-purple-700 text-white"
                        : "text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {role !== "warden" &&
                      item.href === "/matches" &&
                      favouriteIds.length > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {favouriteIds.length}
                        </span>
                      )}
                    {role !== "warden" &&
                      item.href === "/requests" &&
                      pendingRequestCount > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-purple-100 text-purple-800"
                          }`}
                        >
                          {pendingRequestCount}
                        </span>
                      )}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOut();
                }}
                className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-purple-100 px-3 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-900"
              >
                <LogOut className="h-4 w-4 text-slate-500" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Workspace: Persistent Sidebar + Content Panel */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 gap-4 px-4 py-4 sm:px-6 sm:py-5 print:max-w-none print:p-0">
        {/* Desktop Sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block print:hidden">
          <div className="sticky top-18 space-y-3">
            <div className="rounded-xl border border-purple-200/75 bg-white p-2.5 shadow-xs">
              <div className="px-2.5 pb-1.5 pt-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                  {role === "warden"
                    ? "Warden Console"
                    : "Student Housing Portal"}
                </p>
                <p className="text-[11px] text-slate-500">
                  Fall 2026 Hostel Term
                </p>
              </div>

              <nav aria-label="Portal Sidebar" className="mt-1 space-y-0.5">
                {sidebarLinks.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-all ${
                        isActive
                          ? "bg-purple-700 text-white shadow-xs"
                          : "text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </span>

                      {role !== "warden" &&
                        item.href === "/matches" &&
                        favouriteIds.length > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-purple-100 text-purple-800"
                            }`}
                          >
                            {favouriteIds.length}
                          </span>
                        )}

                      {role !== "warden" &&
                        item.href === "/requests" &&
                        pendingRequestCount > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-purple-100 text-purple-800"
                            }`}
                          >
                            {pendingRequestCount}
                          </span>
                        )}
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg border-t border-purple-100 px-2.5 py-2 pt-2.5 text-left text-xs font-medium text-slate-600 transition-colors hover:bg-purple-50 hover:text-purple-900"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span>Sign Out</span>
                </button>
              </nav>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="relative z-10 min-w-0 flex-1">
          <div className="mb-3.5 flex flex-col justify-between gap-2.5 rounded-xl border border-purple-200/75 bg-white px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:px-5 print:hidden">
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 text-xs leading-snug text-slate-600">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2">
                {actions}
              </div>
            )}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
