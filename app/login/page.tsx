import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info, LockKeyhole, Mail } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Portal Sign-In | RoomSync",
  description:
    "University student portal sign-in preview for RoomSync Hostel Housing.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f3fb]">
      <header className="border-b border-purple-200/70 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-purple-200/80 bg-white p-7 shadow-sm sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <LockKeyhole className="h-5 w-5" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-slate-950">
            University Portal Sign-In
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in with your university student credentials to access RoomSync
            Housing.
          </p>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5 text-xs leading-relaxed text-purple-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
            <p>
              Preview UI only: university SSO and backend authentication are not
              connected yet. Return to the Dashboard to explore the sample
              student portal.
            </p>
          </div>

          <form className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="student-email"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                University Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="student-email"
                  type="email"
                  disabled
                  placeholder="student@university.edu"
                  className="w-full cursor-not-allowed rounded-xl border border-purple-100 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-500 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="student-password"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Password
              </label>
              <input
                id="student-password"
                type="password"
                disabled
                placeholder="••••••••"
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-purple-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 placeholder:text-slate-400"
              />
            </div>

            <button
              type="button"
              disabled
              aria-disabled="true"
              className="w-full cursor-not-allowed rounded-xl bg-purple-300 px-4 py-3 text-sm font-semibold text-white"
            >
              University SSO (Not Connected)
            </button>
          </form>

          <div className="mt-6 border-t border-purple-100 pt-5 text-center">
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-xl bg-purple-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-800"
            >
              Open Student Dashboard Preview
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
