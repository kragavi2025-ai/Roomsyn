"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "About", href: "/#about" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-purple-100/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-purple-700 focus:outline-none focus-visible:text-purple-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-purple-900 transition-colors hover:bg-purple-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            Login
          </Link>
          <Link
            href="/get-started"
            className="rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-purple-700/20 transition-all hover:bg-purple-800 hover:shadow-md hover:shadow-purple-700/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-800 active:bg-purple-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="animate-drawer border-t border-purple-100 bg-white/98 px-4 pb-5 pt-3 shadow-lg shadow-purple-950/5 md:hidden"
        >
          <nav
            className="flex flex-col space-y-1"
            aria-label="Mobile Navigation"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-purple-50 hover:text-purple-800 active:bg-purple-100/70"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3.5 flex flex-col gap-2.5 border-t border-purple-100 pt-3.5">
            <Link
              href="/get-started"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-purple-700 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-purple-800 active:scale-[0.99]"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-purple-200 bg-white px-4 text-sm font-semibold text-purple-900 transition-colors hover:bg-purple-50 active:bg-purple-100/60"
            >
              Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
