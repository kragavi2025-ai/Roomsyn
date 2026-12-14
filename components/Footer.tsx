import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

const FOOTER_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "About", href: "/#about" },
  { label: "Login", href: "/login" },
  { label: "Get Started", href: "/get-started" },
] as const;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-purple-100 bg-[#faf8ff]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-start">
          <div className="max-w-md">
            <BrandLogo size="sm" />
            <p className="mt-2.5 text-sm font-semibold text-purple-950">
              RoomSync – Smart Hostel Roommate Matching System
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Helping college hostel students discover compatible roommates
              based on daily lifestyle habits, study preferences, and shared
              living goals using machine learning.
            </p>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-3 sm:gap-x-10"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[38px] items-center text-sm font-medium text-slate-600 transition-colors hover:text-purple-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-purple-200/70 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; 2026 RoomSync. Smart Hostel Roommate Matching System.
          </p>
          <p>Designed for campus hostel communities.</p>
        </div>
      </div>
    </footer>
  );
}
