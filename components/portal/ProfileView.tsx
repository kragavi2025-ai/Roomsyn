"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Info, Save } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";

export function ProfileView() {
  const { profile, updateProfile } = usePortal();
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <PortalShell
      title="My Profile"
      subtitle="Manage your student details and hostel residence preferences (in-memory UI preview)."
      actions={
        <Link
          href="/preferences"
          className="inline-flex min-h-[40px] items-center rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50"
        >
          Edit Roommate Preferences
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Student Identity Summary */}
        <div className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-700 to-violet-950 text-xl font-bold text-white">
              {profile.initials}
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-bold text-slate-950">
                {profile.name}
              </h2>
              <p className="text-xs font-medium text-purple-800">
                {profile.studentId}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {profile.email}
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-purple-100 pt-5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Academic Year</dt>
              <dd className="font-semibold text-slate-900">
                {profile.academicYear}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Department</dt>
              <dd className="font-semibold text-slate-900">
                {profile.department}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Preferred Hall</dt>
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

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-purple-100 bg-[#faf8ff] p-3 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
            <span>
              Changes made here update the current portal preview session only
              (no backend database connected).
            </span>
          </div>
        </div>

        {/* Editable Profile Preview Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-8"
        >
          <h2 className="font-display text-base font-bold text-slate-950">
            Student Profile Details
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Update your displayed residence and academic summary.
          </p>

          {savedBanner && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-purple-300 bg-purple-50 px-4 py-3 text-xs font-semibold text-purple-900">
              <CheckCircle2 className="h-4 w-4 text-purple-700" />
              <span>Profile preview updated for this session.</span>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Academic Year
              </label>
              <select
                value={profile.academicYear}
                onChange={(e) => updateProfile({ academicYear: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
              >
                <option>1st Year (Freshman)</option>
                <option>2nd Year (Sophomore)</option>
                <option>3rd Year (Junior)</option>
                <option>4th Year (Senior)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Department / Major
              </label>
              <input
                type="text"
                value={profile.department}
                onChange={(e) => updateProfile({ department: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
              />
            </div>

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
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700">
              Roommate Introduction Bio
            </label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
            >
              <Save className="h-4 w-4" />
              <span>Save Preview Changes</span>
            </button>
          </div>
        </form>
      </div>
    </PortalShell>
  );
}
