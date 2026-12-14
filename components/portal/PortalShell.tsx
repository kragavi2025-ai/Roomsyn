"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ChevronDown,
  ClipboardCheck,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  User,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { usePortal } from "@/components/portal/PortalContext";

const TOP_NAV_LINKS = [
  { label: "Dashboard", href: "/" },
  { label: "Application", href: "/room-application" },
  { label: "Residency", href: "/residency" },
  { label: "Staff", href: "/staff" },
] as const;

const SIDEBAR_LINKS = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "My Profile", href: "/profile", icon: User },
  {
    label: "Roommate Preferences",
    href: "/preferences",
    icon: SlidersHorizontal,
  },
  { label: "Find Roommates", href: "/find-roommates", icon: Search },
  { label: "My Matches", href: "/matches", icon: Heart },
  { label: "Room Application", href: "/room-application", icon: ClipboardCheck },
  { label: "My Requests", href: "/requests", icon: Inbox },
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
  const { profile, favouriteIds, requests } = usePortal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const pendingRequestCount = requests.filter(
    (r) => r.status === "Pending"
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f3fb] text-slate-950">
      {/* University Portal Top Bar */}
      <header className="sticky top-0 z-40 border-b border-purple-200/70 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close portal menu" : "Open portal menu"}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-purple-100 bg-purple-50/70 text-purple-900 transition-colors hover:bg-purple-100 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <BrandLogo />
          </div>

          {/* Desktop Horizontal University Nav */}
          <nav
            aria-label="University Portal Navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {TOP_NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-purple-50 font-semibold text-purple-800"
                      : "text-slate-600 hover:bg-purple-50/60 hover:text-purple-800"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Student Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              className="flex min-h-[42px] items-center gap-2.5 rounded-xl border border-purple-200/80 bg-[#faf8ff] px-2.5 py-1.5 text-left transition-colors hover:border-purple-300 hover:bg-purple-50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-700 text-xs font-bold text-white">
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
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>

            {profileMenuOpen && (
              <div className="animate-drawer absolute right-0 mt-2 w-60 rounded-2xl border border-purple-200/80 bg-white p-2 shadow-xl shadow-purple-950/10">
                <div className="border-b border-purple-100 px-3 py-2.5">
                  <p className="text-xs font-bold text-slate-900">
                    {profile.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {profile.email}
                  </p>
                  <span className="mt-1.5 inline-flex rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-800">
                    Preview Student Session
                  </span>
                </div>
                <div className="mt-1 space-y-0.5">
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
                  <Link
                    href="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                  >
                    <Settings className="h-3.5 w-3.5 text-purple-700" />
                    Portal Settings
                  </Link>
                  <Link
                    href="/login"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl border-t border-purple-100 px-3 py-2 pt-2.5 text-xs font-medium text-slate-600 hover:bg-purple-50 hover:text-purple-900"
                  >
                    <LogOut className="h-3.5 w-3.5 text-slate-500" />
                    Portal Sign-In View
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Drawer Navigation (Top Nav + Sidebar Items) */}
        {mobileMenuOpen && (
          <div className="animate-drawer border-t border-purple-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
            <div className="mb-3 flex flex-wrap gap-1.5 border-b border-purple-100 pb-3 md:hidden">
              {TOP_NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      isActive
                        ? "bg-purple-700 text-white"
                        : "bg-purple-50 text-purple-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <nav
              aria-label="Mobile Portal Sidebar"
              className="grid grid-cols-1 gap-1 sm:grid-cols-2"
            >
              {SIDEBAR_LINKS.map((item) => {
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
                    {item.href === "/matches" && favouriteIds.length > 0 && (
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
                    {item.href === "/requests" && pendingRequestCount > 0 && (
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
            </nav>
          </div>
        )}
      </header>

      {/* Main Workspace: Persistent Sidebar + Content Panel */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-22 space-y-4">
            <div className="rounded-2xl border border-purple-200/75 bg-white p-3 shadow-xs">
              <div className="px-3 pb-2 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  Student Housing Portal
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Fall 2026 Hostel Term
                </p>
              </div>

              <nav aria-label="Portal Sidebar" className="mt-1 space-y-1">
                {SIDEBAR_LINKS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? "bg-purple-700 text-white shadow-sm shadow-purple-700/20"
                          : "text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>

                      {item.href === "/matches" && favouriteIds.length > 0 && (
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

                      {item.href === "/requests" && pendingRequestCount > 0 && (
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
              </nav>
            </div>

            {/* University Term Info Card */}
            <div className="rounded-2xl border border-purple-200/75 bg-gradient-to-br from-[#faf8ff] to-purple-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-950">
                <Building2 className="h-4 w-4 text-purple-700" />
                <span>Campus Residence Preview</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Sample student portal data is displayed for UI preview. Backend
                storage, auth, and live ML scoring are not active yet.
              </p>
              <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-purple-800">
                <Users className="h-3.5 w-3.5" />
                <span>{profile.preferredHall}</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1">
          <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-purple-200/75 bg-white px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:px-6">
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2.5">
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
