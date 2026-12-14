"use client";

import Link from "next/link";
import { Building2, CheckCircle2, ClipboardCheck, Info } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";

export function RoomApplicationView() {
  const {
    profile,
    updateProfile,
    applicationStatus,
    submitApplicationPreview,
    group,
    favouriteIds,
  } = usePortal();

  const steps = [
    { label: "1. Student Details", done: true },
    { label: "2. Roommate Selection", done: true },
    { label: "3. Hall & Room Choice", done: applicationStatus.submitted },
    { label: "4. Housing Office Assignment", done: false },
  ];

  return (
    <PortalShell
      title="Room Application"
      subtitle={`${applicationStatus.term} · ${applicationStatus.stage}`}
      actions={
        <Link
          href="/find-roommates"
          className="inline-flex min-h-[40px] items-center rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50"
        >
          Back to Find Roommates
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Progress Stepper */}
        <section className="rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-purple-700">
            Application Progress
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.label}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-semibold ${
                  step.done
                    ? "border-purple-300 bg-purple-50 text-purple-950"
                    : "border-purple-100 bg-[#faf8ff] text-slate-600"
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    step.done ? "text-purple-700" : "text-slate-300"
                  }`}
                />
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Application Form Card */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-8">
            <div className="flex items-center gap-2.5">
              <Building2 className="h-5 w-5 text-purple-700" />
              <h2 className="font-display text-base font-bold text-slate-950">
                Residence Hall & Room Preferences
              </h2>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5 text-xs text-purple-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
              <p>
                Preview workflow only: submitting updates the application
                status inside this browser session without writing to a
                university database.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Preferred Residence Hall
                </label>
                <select
                  value={profile.preferredHall}
                  onChange={(e) =>
                    updateProfile({ preferredHall: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                >
                  <option>Lavender Crest Hall (Block B)</option>
                  <option>Violet Courtyard (Block A)</option>
                  <option>Orchid North Wing (Block C)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Room Configuration
                </label>
                <select
                  value={profile.roomType}
                  onChange={(e) => updateProfile({ roomType: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                >
                  <option>Twin Sharing · AC</option>
                  <option>Twin Sharing · Non-AC</option>
                  <option>Single Studio · AC</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-purple-100 pt-5">
              <p className="text-xs text-slate-600">
                {group
                  ? `Linked Group: ${group.name}`
                  : `${favouriteIds.length} saved favourite roommate(s)`}
              </p>

              <button
                type="button"
                disabled={applicationStatus.submitted}
                onClick={submitApplicationPreview}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-colors ${
                  applicationStatus.submitted
                    ? "bg-purple-100 text-purple-900"
                    : "bg-purple-700 text-white hover:bg-purple-800"
                }`}
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>
                  {applicationStatus.submitted
                    ? "Preview Application Submitted"
                    : "Submit Application Preview"}
                </span>
              </button>
            </div>
          </div>

          <aside className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-4">
            <h3 className="font-display text-base font-bold text-slate-950">
              Application Summary
            </h3>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2 border-b border-purple-50 pb-2.5">
                <dt className="text-slate-500">Applicant</dt>
                <dd className="font-semibold text-slate-900">{profile.name}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-purple-50 pb-2.5">
                <dt className="text-slate-500">Student ID</dt>
                <dd className="font-semibold text-slate-900">
                  {profile.studentId}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-purple-50 pb-2.5">
                <dt className="text-slate-500">Selected Hall</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {profile.preferredHall}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Room Type</dt>
                <dd className="font-semibold text-slate-900">
                  {profile.roomType}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </PortalShell>
  );
}
