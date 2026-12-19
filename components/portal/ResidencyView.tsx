"use client";

import Link from "next/link";
import { Building2, CheckCircle2, Clock } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

const RESIDENCE_HALLS = [
  {
    name: "Lavender Crest Hall (Block B)",
    bestFor: "Popular for 2nd Year",
    roomOptions: "Twin Sharing · AC & Non-AC",
    quietHours: "10:30 PM – 6:30 AM",
    facilities: ["24/7 Study Lounge", "Campus Wi-Fi", "Laundry"],
  },
  {
    name: "Violet Courtyard (Block A)",
    bestFor: "First-Year Friendly",
    roomOptions: "Twin Sharing · Single Studio",
    quietHours: "10:00 PM – 6:30 AM",
    facilities: ["1st Year Community Floor", "Courtyard Access", "Reading Room"],
  },
  {
    name: "Orchid North Wing (Block C)",
    bestFor: "Extended Study Hours",
    roomOptions: "Twin Sharing · AC",
    quietHours: "11:30 PM – 7:00 AM",
    facilities: ["Late Study Pods", "Indoor Recreation", "Pantry Floor"],
  },
] as const;

export function ResidencyView() {
  return (
    <PortalShell
      title="Campus Residency & Hostel Blocks"
      subtitle="Compare campus residence blocks, room options, quiet hours, and key facilities."
      actions={
        <Link
          href="/profile"
          className="inline-flex min-h-[40px] items-center rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
        >
          Update Hall Choice
        </Link>
      }
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        {RESIDENCE_HALLS.map((hall) => (
          <article
            key={hall.name}
            className="rounded-xl border border-purple-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950 sm:text-lg">
                    {hall.name}
                  </h2>
                  <p className="text-xs font-medium text-purple-800">
                    {hall.bestFor}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-900 ring-1 ring-purple-100">
                <Clock className="h-3.5 w-3.5 text-purple-700" />
                <span>Quiet Hours: {hall.quietHours}</span>
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-purple-100 pt-4 sm:grid-cols-2">
              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] px-3.5 py-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Room Options
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-900 sm:text-sm">
                  {hall.roomOptions}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] px-3.5 py-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Key Facilities
                </p>
                <ul className="mt-1.5 space-y-1">
                  {hall.facilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-1.5 text-xs text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </PortalShell>
  );
}
