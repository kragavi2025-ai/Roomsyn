"use client";

import { Building2, Clock, Mail, ShieldCheck } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";

const STAFF_DIRECTORY = [
  {
    initials: "DR",
    name: "Dr. Nandini Rao",
    role: "Chief Residence Warden",
    office: "Housing Administration · Room 102",
    hours: "Mon–Fri · 9:30 AM – 5:00 PM",
    email: "warden.housing@university.edu",
  },
  {
    initials: "AK",
    name: "Arjun Krishnan",
    role: "Block B & A Residence Coordinator",
    office: "Lavender Crest Desk · Ground Floor",
    hours: "Mon–Sat · 10:00 AM – 6:30 PM",
    email: "blockb.support@university.edu",
  },
  {
    initials: "PS",
    name: "Priya Sen",
    role: "Student Roommate Mediation Advisor",
    office: "Student Wellness Wing · Block C",
    hours: "Mon–Fri · 11:00 AM – 4:30 PM",
    email: "reslife.advisor@university.edu",
  },
] as const;

export function StaffView() {
  return (
    <PortalShell
      title="Residence & Housing Staff"
      subtitle="Sample university housing office contacts and hall coordinators."
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {STAFF_DIRECTORY.map((staff) => (
          <article
            key={staff.name}
            className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-sm font-bold text-white">
                {staff.initials}
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-slate-950">
                  {staff.name}
                </h2>
                <p className="text-xs font-semibold text-purple-800">
                  {staff.role}
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-purple-100 pt-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                <span>{staff.office}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                <span>{staff.hours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                <span className="truncate">{staff.email}</span>
              </div>
            </dl>

            <div className="mt-4 flex items-center gap-1.5 rounded-xl bg-[#faf8ff] px-3 py-2 text-[11px] font-medium text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-purple-700" />
              <span>Sample staff directory entry</span>
            </div>
          </article>
        ))}
      </div>
    </PortalShell>
  );
}
