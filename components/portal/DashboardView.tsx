"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  DoorOpen,
  Pencil,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
  Wind,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import {
  type RoommateCandidate,
  usePortal,
} from "@/components/portal/PortalContext";
import { RoommateCard } from "@/components/portal/RoommateCard";
import { RoommateProfileModal } from "@/components/portal/RoommateProfileModal";
import { countQuestionnaireProgress } from "@/components/portal/preferenceSchema";

export function DashboardView() {
  const {
    userId,
    role,
    isAuthenticated,
    profile,
    profileSubmitted,
    preferences,
    questionnaire,
    questionnaireStatus,
    candidates,
    allocatedRoom,
    favouriteIds,
    toggleFavourite,
    requests,
    sendPairRequest,
    applicationStatus,
  } = usePortal();

  const [selectedCandidate, setSelectedCandidate] =
    useState<RoommateCandidate | null>(null);

  const topRecommendations = candidates.slice(0, 3);
  const prefProgress = countQuestionnaireProgress(questionnaire);
  const isPreferencesSubmitted =
    isAuthenticated && questionnaireStatus === "submitted";

  const profileScore = profileSubmitted
    ? 100
    : profile.department.trim()
      ? 50
      : 0;
  const preferencesScore = isPreferencesSubmitted
    ? 100
    : prefProgress.percentage;
  const overallCompletionPct = Math.round(
    (profileScore + preferencesScore) / 2
  );

  return (
    <PortalShell
      title={
        isAuthenticated ? `Welcome back, ${profile.name}` : "RoomSync Student Portal"
      }
      subtitle={
        isAuthenticated
          ? `${applicationStatus.term} · Student ID ${profile.studentId}`
          : `${applicationStatus.term} · Sign in with your university account to manage your hostel profile`
      }
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        {/* Warden Console Banner (Wardens only) */}
        {role === "warden" && (
          <section
            aria-label="Hostel Warden Console"
            className="flex flex-col justify-between gap-3 rounded-xl border border-purple-200 bg-gradient-to-r from-[#faf8ff] to-purple-50/70 p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                  Hostel Warden Mode Active
                </h2>
                <p className="text-xs text-slate-600">
                  Manage room allocations, publish assignments, and sync records
                  to Google Sheets.
                </p>
              </div>
            </div>
            <Link
              href="/staff"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
            >
              <span>Open Warden Console</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        )}

        {/* Card 1: Status & Next Step */}
        <section
          aria-label="Status and Next Step"
          className="rounded-xl border border-purple-200/80 bg-white p-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Status &amp; Next Step
              </span>
              <h2 className="mt-0.5 font-display text-base font-bold text-slate-950">
                Profile &amp; Preferences Completion
              </h2>
            </div>
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-900">
              {overallCompletionPct}%
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
              style={{ width: `${overallCompletionPct}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-purple-100 bg-[#faf8ff] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-purple-700" />
                <span className="text-xs font-semibold text-slate-800">
                  Student Profile
                </span>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  profileSubmitted
                    ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                    : "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                }`}
              >
                {profileSubmitted ? "Submitted" : "Incomplete"}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-purple-100 bg-[#faf8ff] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-purple-700" />
                <span className="text-xs font-semibold text-slate-800">
                  Roommate Preferences
                </span>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isPreferencesSubmitted
                    ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                    : "bg-amber-50 text-amber-900 ring-1 ring-amber-200"
                }`}
              >
                {isPreferencesSubmitted
                  ? "Submitted"
                  : `${prefProgress.answered}/${prefProgress.total} answered`}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              href="/profile"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
            >
              <User className="h-3.5 w-3.5 text-purple-700" />
              <span>Complete Profile</span>
            </Link>

            <Link
              href="/preferences"
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Update Preferences</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Card 2: Hostel Allocation Status */}
        {role !== "warden" && (
          <section
            aria-label="Hostel Allocation Status"
            className="rounded-xl border border-purple-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-purple-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                  <DoorOpen className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-bold text-slate-950">
                      {allocatedRoom
                        ? "My Allocated Room"
                        : "Hostel Allocation Status"}
                    </h2>
                    {allocatedRoom && (
                      <span className="inline-flex shrink-0 whitespace-nowrap rounded-lg bg-purple-700 px-2.5 py-0.5 font-mono text-xs font-bold text-white shadow-xs">
                        {allocatedRoom.roomNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Official room assignment published by the Hostel Warden
                  </p>
                </div>
              </div>

              {allocatedRoom ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Published
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200">
                  <Clock className="h-3.5 w-3.5 text-amber-700" />
                  Allocation Pending
                </span>
              )}
            </div>

            {allocatedRoom ? (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <DoorOpen className="h-3.5 w-3.5 text-purple-700" />
                      <span>Room Number</span>
                    </div>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-950">
                      {allocatedRoom.roomNumber}
                    </p>
                  </div>

                  <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Building2 className="h-3.5 w-3.5 text-purple-700" />
                      <span>Hostel Hall</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      {allocatedRoom.hostelBlock}
                    </p>
                  </div>

                  <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Wind className="h-3.5 w-3.5 text-purple-700" />
                      <span>Room Type</span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      {allocatedRoom.acType} · {allocatedRoom.roomType}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Roommates ({allocatedRoom.members.length})
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {allocatedRoom.members.map((member) => {
                      const isSelf =
                        (userId && member.id === userId) ||
                        (Boolean(profile.email) &&
                          Boolean(member.email) &&
                          member.email?.toLowerCase() ===
                            profile.email.toLowerCase()) ||
                        (Boolean(profile.studentId) &&
                          profile.studentId !== "Pending ID" &&
                          member.studentId.toLowerCase() ===
                            profile.studentId.toLowerCase());
                      return (
                        <div
                          key={member.id}
                          className={`rounded-xl border p-3 ${
                            isSelf
                              ? "border-purple-300 bg-purple-50/70"
                              : "border-purple-100 bg-[#faf8ff]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold leading-snug text-slate-950">
                              {member.name}
                            </p>
                            {isSelf && (
                              <span className="shrink-0 whitespace-nowrap rounded-full bg-purple-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                                You
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-[11px] font-semibold text-purple-800">
                            {member.studentId}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600">
                            {member.department}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-dashed border-purple-200 bg-[#faf8ff] p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Allocation Pending — Waiting for Warden
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {isAuthenticated
                        ? "Your room number, hall, and roommates will appear here once published."
                        : "Sign in with your university student account to view your published hostel allocation."}
                    </p>
                  </div>
                </div>

                {!isAuthenticated && (
                  <Link
                    href="/login"
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-purple-800"
                  >
                    <span>Sign In</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}
          </section>
        )}

        {/* Card 3: Lifestyle Summary (shown only when preferences are submitted) */}
        {isPreferencesSubmitted && (
          <section
            aria-label="Lifestyle Summary"
            className="rounded-xl border border-purple-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-950">
                Lifestyle Summary
              </h2>
              <Link
                href="/preferences"
                className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Link>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-purple-700" />
                  <span>Sleep Schedule</span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.sleepSchedule || "Not specified"}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-purple-700" />
                  <span>Study Habits</span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.studyHabits || "Not specified"}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Users className="h-3.5 w-3.5 text-purple-700" />
                  <span>Social Style</span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.socialPreference || "Not specified"}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-purple-700" />
                  <span>Cleanliness</span>
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.cleanliness || "Not specified"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Card 4 (Optional): Recommended Roommates (shown only when real matches exist) */}
        {topRecommendations.length > 0 && (
          <section
            aria-label="Recommended Roommates"
            className="rounded-xl border border-purple-200/80 bg-white p-5 shadow-xs"
          >
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950">
                  Recommended Roommates
                </h2>
                <p className="text-xs text-slate-500">
                  Top compatible students registered in RoomSync
                </p>
              </div>
              <Link
                href="/find-roommates"
                className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col gap-3.5">
              {topRecommendations.map((candidate) => (
                <RoommateCard
                  key={candidate.id}
                  candidate={candidate}
                  isFavourite={favouriteIds.includes(candidate.id)}
                  onToggleFavourite={toggleFavourite}
                  onViewProfile={setSelectedCandidate}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <RoommateProfileModal
        candidate={selectedCandidate}
        isFavourite={
          selectedCandidate
            ? favouriteIds.includes(selectedCandidate.id)
            : false
        }
        requestSent={
          selectedCandidate
            ? requests.some(
                (r) =>
                  r.candidateId === selectedCandidate.id &&
                  r.status === "Pending"
              )
            : false
        }
        onClose={() => setSelectedCandidate(null)}
        onToggleFavourite={toggleFavourite}
        onSendRequest={sendPairRequest}
      />
    </PortalShell>
  );
}
