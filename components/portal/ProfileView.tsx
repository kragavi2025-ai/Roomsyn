"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Pencil,
  Save,
  Send,
  ShieldCheck,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import {
  type StudentProfile,
  usePortal,
} from "@/components/portal/PortalContext";

const ROOM_TYPE_OPTIONS = [
  "Quad Sharing · AC",
  "Quad Sharing · Non-AC",
  "Twin Sharing · AC",
  "Twin Sharing · Non-AC",
] as const;

export function ProfileView() {
  const {
    isAuthenticated,
    isSaving,
    profile,
    profileSubmitted,
    saveProfileChanges,
    submitProfile,
    unlockProfileForEdit,
  } = usePortal();

  const [draftOverrides, setDraftOverrides] = useState<Partial<StudentProfile>>(
    {}
  );
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Separate draft state for right-side form inputs; left card, sidebar, and navbar stay bound to committed `profile`
  const draftProfile: StudentProfile = {
    ...profile,
    ...draftOverrides,
  };

  const updateDraft = (patch: Partial<StudentProfile>) => {
    setDraftOverrides((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveChanges = async () => {
    setToast(null);
    const res = await saveProfileChanges(draftProfile);
    if (res.ok) {
      setDraftOverrides({});
      setToast({
        type: "success",
        message: "Profile changes saved to Supabase.",
      });
    } else {
      setToast({
        type: "error",
        message: res.error || "Failed to save profile changes.",
      });
    }
  };

  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);

    if (!draftProfile.name.trim() || !draftProfile.department.trim()) {
      setToast({
        type: "error",
        message:
          "Please provide your Full Name and Department / Major before submitting.",
      });
      return;
    }

    if (!draftProfile.preferredHall.trim() || !draftProfile.roomType.trim()) {
      setToast({
        type: "error",
        message:
          "Please select your preferred residence hall and room type before submitting.",
      });
      return;
    }

    const res = await submitProfile(draftProfile);
    if (res.ok) {
      setDraftOverrides({});
      setToast({
        type: "success",
        message: "Profile submitted and saved to Supabase.",
      });
    } else {
      setToast({
        type: "error",
        message: res.error || "Failed to submit profile.",
      });
    }
  };

  return (
    <PortalShell
      title="My Profile"
      subtitle="Manage and submit your student profile and hostel residence details."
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
        {/* Left-Side Student Identity Summary Card (strictly bound to committed `profile` + `profileSubmitted`) */}
        <div className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-4">
          <div className="flex items-start justify-between gap-2">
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
                  {profile.email || "Not signed in"}
                </p>
              </div>
            </div>

            {profileSubmitted ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                Submitted
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-200">
                <Clock className="h-3 w-3 text-amber-700" />
                Pending
              </span>
            )}
          </div>

          {profileSubmitted ? (
            <dl className="mt-6 space-y-3 border-t border-purple-100 pt-5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Academic Year</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {profile.academicYear || "Not set"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Department</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {profile.department || "Not set"}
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
                <dd className="text-right font-semibold text-slate-900">
                  {profile.roomType}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-purple-200 bg-[#faf8ff] p-4 text-xs text-slate-600">
              <p className="font-bold text-slate-900">
                Profile not submitted yet
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Complete your academic and hostel details on the right and click{" "}
                <span className="font-semibold text-purple-900">
                  Submit Profile
                </span>{" "}
                to lock in your summary.
              </p>
            </div>
          )}

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-purple-100 bg-[#faf8ff] p-3 text-xs text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
            <span>
              {isAuthenticated
                ? "Your profile details are synced with your Supabase student record."
                : "Sign in with your university account to save and submit your profile to Supabase."}
            </span>
          </div>
        </div>

        {/* Right-Side Panel: Read-Only Submitted Summary OR Editable Draft Form */}
        {profileSubmitted ? (
          <section
            aria-label="Submitted Profile Summary"
            className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-purple-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-slate-950">
                    Submitted Profile Summary
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Submitted
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Your residence profile is locked and persisted in Supabase.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  setDraftOverrides({});
                  void unlockProfileForEdit();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
              >
                <Pencil className="h-3.5 w-3.5 text-purple-700" />
                <span>Edit Details</span>
              </button>
            </div>

            {toast && (
              <div
                role={toast.type === "error" ? "alert" : "status"}
                className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
                  toast.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-red-200 bg-red-50 text-red-900"
                }`}
              >
                {toast.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                )}
                <span>{toast.message}</span>
              </div>
            )}

            <dl className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  Full Name
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {profile.name}
                </dd>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  Academic Year
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {profile.academicYear || "Not specified"}
                </dd>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  Department / Major
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {profile.department || "Not specified"}
                </dd>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  Preferred Residence Hall
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {profile.preferredHall}
                </dd>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5 sm:col-span-2">
                <dt className="text-[11px] font-medium text-slate-500">
                  Room Type
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {profile.roomType}
                </dd>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5 sm:col-span-2">
                <dt className="text-[11px] font-medium text-slate-500">
                  Roommate Introduction Bio
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-800">
                  {profile.bio.trim() || "No introduction bio added."}
                </dd>
              </div>
            </dl>
          </section>
        ) : (
          <form
            onSubmit={handleSubmitProfile}
            className="rounded-2xl border border-purple-200/75 bg-white p-6 shadow-xs lg:col-span-8"
          >
            <h2 className="font-display text-base font-bold text-slate-950">
              Student Profile Details
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Update your academic details, preferred hall, and room type, then
              save or submit your profile.
            </p>

            {toast && (
              <div
                role={toast.type === "error" ? "alert" : "status"}
                className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
                  toast.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-red-200 bg-red-50 text-red-900"
                }`}
              >
                {toast.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                )}
                <span>{toast.message}</span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-full-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="profile-full-name"
                  type="text"
                  required
                  value={draftProfile.name}
                  onChange={(e) => updateDraft({ name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-academic-year"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Academic Year
                </label>
                <select
                  id="profile-academic-year"
                  value={draftProfile.academicYear || "1st Year (Freshman)"}
                  onChange={(e) =>
                    updateDraft({ academicYear: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                >
                  <option>1st Year (Freshman)</option>
                  <option>2nd Year (Sophomore)</option>
                  <option>3rd Year (Junior)</option>
                  <option>4th Year (Senior)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-department"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Department / Major
                </label>
                <input
                  id="profile-department"
                  type="text"
                  required
                  value={draftProfile.department}
                  onChange={(e) => updateDraft({ department: e.target.value })}
                  placeholder="B.Tech Computer Science"
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-preferred-hall"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Preferred Residence Hall
                </label>
                <select
                  id="profile-preferred-hall"
                  value={draftProfile.preferredHall}
                  onChange={(e) =>
                    updateDraft({ preferredHall: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                >
                  <option value="" disabled>
                    Select preferred residence hall
                  </option>
                  <option value="Lavender Crest Hall (Block B)">
                    Lavender Crest Hall (Block B)
                  </option>
                  <option value="Violet Courtyard (Block A)">
                    Violet Courtyard (Block A)
                  </option>
                  <option value="Orchid North Wing (Block C)">
                    Orchid North Wing (Block C)
                  </option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="profile-room-type"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Room Type
                </label>
                <select
                  id="profile-room-type"
                  value={draftProfile.roomType}
                  onChange={(e) => updateDraft({ roomType: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                >
                  <option value="" disabled>
                    Select room type
                  </option>
                  {ROOM_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  {!ROOM_TYPE_OPTIONS.includes(
                    draftProfile.roomType as (typeof ROOM_TYPE_OPTIONS)[number]
                  ) &&
                    draftProfile.roomType && (
                      <option value={draftProfile.roomType}>
                        {draftProfile.roomType}
                      </option>
                    )}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="profile-bio"
                className="block text-xs font-semibold text-slate-700"
              >
                Roommate Introduction Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={draftProfile.bio}
                onChange={(e) => updateDraft({ bio: e.target.value })}
                placeholder="Share a short note about your routine and roommate preferences..."
                className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveChanges}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-purple-200 bg-[#faf8ff] px-4 py-2.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin text-purple-700" />
                ) : (
                  <Save className="h-4 w-4 text-purple-700" />
                )}
                <span>Save Changes</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Submit Profile</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </PortalShell>
  );
}
