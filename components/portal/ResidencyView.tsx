"use client";

import Link from "next/link";
import { Building2, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

const RESIDENCE_HALLS = [
  {
    name: "Lavender Crest Hall (Block B)",
    roomTypes: "Twin Sharing · AC & Non-AC",
    quietHours: "10:30 PM – 6:30 AM",
    highlights: ["24/7 Study Lounge", "High-Speed Campus Wi-Fi", "Laundry Wing"],
    badge: "Popular for 2nd Year",
  },
  {
    name: "Violet Courtyard (Block A)",
    roomTypes: "Twin Sharing · Single Studio",
    quietHours: "10:00 PM – 6:30 AM",
    highlights: ["1st Year Community Floor", "Courtyard Access", "Reading Room"],
    badge: "First-Year Friendly",
  },
  {
    name: "Orchid North Wing (Block C)",
    roomTypes: "Twin Sharing · AC",
    quietHours: "11:30 PM – 7:00 AM",
    highlights: ["Late Study Pods", "Indoor Recreation", "Pantry Floor"],
    badge: "Extended Study Hours",
  },
] as const;

export function ResidencyView() {
  return (
    <PortalShell
      title="Campus Residency & Hostel Blocks"
      subtitle="Explore university residence halls, room configurations, and hostel quiet-hour guidelines."
      actions={
        <Link
          href="/room-application"
          className="inline-flex min-h-[40px] items-center rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
        >
          Update Hall Choice
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {RESIDENCE_HALLS.map((hall) => (
          <article
            key={hall.name}
            className="flex flex-col justify-between rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                  <Building2 className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-800">
                  {hall.badge}
                </span>
              </div>

              <h2 className="mt-4 font-display text-lg font-bold text-slate-950">
                {hall.name}
              </h2>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {hall.roomTypes}
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-purple-100 bg-[#faf8ff] px-3 py-2 text-xs font-medium text-purple-950">
                <Clock className="h-3.5 w-3.5 text-purple-700" />
                <span>Quiet Hours: {hall.quietHours}</span>
              </div>

              <ul className="mt-4 space-y-2">
                {hall.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-purple-700" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center gap-1.5 border-t border-purple-100 pt-4 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-purple-700" />
              <span>Sample residence hall catalog</span>
            </div>
          </article>
        ))}
      </div>
    </PortalShell>
  );
}
