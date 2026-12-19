"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DoorOpen,
  Heart,
  Inbox,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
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

export function DashboardView() {
  const {
    userId,
    role,
    isAuthenticated,
    profile,
    preferences,
    candidates,
    allocatedRoom,
    favouriteIds,
    toggleFavourite,
    requests,
    sendPairRequest,
    group,
    applicationStatus,
  } = usePortal();

  const [selectedCandidate, setSelectedCandidate] =
    useState<RoommateCandidate | null>(null);

  const pendingRequests = requests.filter((r) => r.status === "Pending").length;
  const topRecommendations = candidates.slice(0, 3);

  const profileChecklist = [
    { label: "Academic & Hall Details", done: Boolean(profile.department) },
    { label: "Student Bio Added", done: Boolean(profile.bio.trim()) },
    { label: "Lifestyle Preferences Set", done: Boolean(preferences.sleepSchedule) },
    {
      label: "Roommate Shortlist Started",
      done: favouriteIds.length > 0 || Boolean(group),
    },
  ];
  const completedItems = profileChecklist.filter((c) => c.done).length;
  const profileCompletionPct = Math.round(
    (completedItems / profileChecklist.length) * 100
  );

  return (
    <PortalShell
      title={`Welcome back, ${profile.name}`}
      subtitle={`${applicationStatus.term} · Student ID ${profile.studentId} · UI Preview Mode (sample data)`}
      actions={
        <>
          <Link
            href="/find-roommates"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Find Roommates</span>
          </Link>
          <Link
            href="/room-application"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-purple-700" />
            <span>Room Application</span>
          </Link>
        </>
      }
    >
      <div className="space-y-3.5">
        {/* Top Allocation / Warden Banner */}
        {role === "warden" ? (
          <section
            aria-label="Hostel Warden Console"
            className="flex flex-col justify-between gap-3 rounded-xl border border-purple-200 bg-gradient-to-r from-[#faf8ff] to-purple-50/70 p-4 shadow-xs sm:flex-row sm:items-center"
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
                  Manage 4-member Quad Sharing allocations, publish rooms to
                  Supabase, and sync assignments to Google Sheets.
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
        ) : (
          <section
            aria-label="My Allocated Room"
            className="rounded-xl border border-purple-200/80 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-purple-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                  <DoorOpen className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                      My Allocated Room
                    </h2>
                    {allocatedRoom && (
                      <span className="inline-flex shrink-0 whitespace-nowrap rounded-lg bg-purple-700 px-2.5 py-0.5 font-mono text-xs font-bold text-white shadow-xs">
                        {allocatedRoom.roomNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Official hostel assignment published by your Hostel Warden
                  </p>
                </div>
              </div>

              {allocatedRoom ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Published Assignment
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-200">
                  <Clock className="h-3.5 w-3.5 text-amber-700" />
                  Pending Publication
                </span>
              )}
            </div>

            {allocatedRoom ? (
              <div className="mt-3.5 space-y-3.5">
                {/* Room Metadata Grid */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Building2 className="h-3.5 w-3.5 text-purple-700" />
                      <span>Hostel Block</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                      {allocatedRoom.hostelBlock}
                    </p>
                  </div>

                  <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Wind className="h-3.5 w-3.5 text-purple-700" />
                      <span>AC / Non-AC Type</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                      {allocatedRoom.acType} · {allocatedRoom.roomType}
                    </p>
                  </div>

                  <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                      <Sparkles className="h-3.5 w-3.5 text-purple-700" />
                      <span>Average Compatibility</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2.5">
                      <span className="text-base font-bold text-purple-900">
                        {allocatedRoom.averageCompatibility}%
                      </span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-purple-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800"
                          style={{
                            width: `${allocatedRoom.averageCompatibility}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Roommates Grid */}
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Assigned Roommates ({allocatedRoom.members.length})
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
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
                            <p className="text-xs font-bold leading-snug text-slate-950 sm:text-sm">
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
                          <p className="mt-0.5 text-[11px] text-slate-600">
                            {member.department}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Matched Alignment Traits Footer */}
                {allocatedRoom.matchedTraits.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-purple-100 pt-3">
                    <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Alignment Factors:
                    </span>
                    {allocatedRoom.matchedTraits.map((trait) => (
                      <span
                        key={trait}
                        className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-medium text-purple-800 ring-1 ring-purple-100"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3.5 flex flex-col justify-between gap-3 rounded-xl border border-dashed border-purple-200 bg-[#faf8ff] p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 sm:text-sm">
                      Room allocation pending — waiting for the Hostel Warden to
                      publish room assignments.
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {isAuthenticated
                        ? "Your room number and roommate roster will appear here once published."
                        : "Sign in with your university student account to view your published hostel room assignment."}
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

        {/* Top Status Cards Grid */}
        <section
          aria-label="Application and Matching Overview"
          className="grid grid-cols-1 gap-3.5 md:grid-cols-3"
        >
          {/* Profile Completion Card */}
          <div className="rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Profile Completion
              </span>
              <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-900">
                {profileCompletionPct}%
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
                style={{ width: `${profileCompletionPct}%` }}
              />
            </div>

            <ul className="mt-3 space-y-1">
              {profileChecklist.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2 text-xs text-slate-600"
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      item.done ? "text-purple-700" : "text-slate-300"
                    }`}
                  />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/profile"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>Review My Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Hostel Application Status Card */}
          <div className="flex flex-col justify-between rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  Hostel Application
                </span>
                <Building2 className="h-4 w-4 text-purple-700" />
              </div>

              <p className="mt-2 font-display text-base font-bold leading-snug text-slate-950">
                {applicationStatus.stage}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Step {applicationStatus.step} of {applicationStatus.totalSteps} ·{" "}
                {applicationStatus.preferredHall}
              </p>

              <div className="mt-2.5 inline-flex rounded-lg border border-purple-100 bg-[#faf8ff] px-2.5 py-1 text-xs font-medium text-purple-900">
                {applicationStatus.roomType}
              </div>
            </div>

            <Link
              href="/room-application"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>Manage Application</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Roommate Matching Status Card */}
          <div className="flex flex-col justify-between rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
                  Roommate Matching
                </span>
                <UserCheck className="h-4 w-4 text-purple-700" />
              </div>

              <p className="mt-2 font-display text-base font-bold leading-snug text-slate-950">
                {group ? `Group: ${group.name}` : "Browsing Sample Matches"}
              </p>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-2">
                  <p className="text-base font-bold text-purple-900">
                    {favouriteIds.length}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">
                    Saved Favourites
                  </p>
                </div>
                <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-2">
                  <p className="text-base font-bold text-purple-900">
                    {pendingRequests}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">
                    Pending Requests
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/matches"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>View My Matches</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Lifestyle Preference Summary + Quick Actions */}
        <section className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
          {/* Lifestyle Preference Summary */}
          <div className="rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                  Lifestyle Preference Summary
                </h2>
                <p className="text-xs text-slate-500">
                  Active signals used by Weighted Cosine Similarity scoring
                </p>
              </div>
              <Link
                href="/preferences"
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-[#faf8ff] px-3 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-purple-700" />
                <span>Edit Preferences</span>
              </Link>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-purple-700" />
                  Sleep Schedule
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.sleepSchedule}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Users className="h-3.5 w-3.5 text-purple-700" />
                  Social Style
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.socialPreference}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-purple-700" />
                  Study Habits
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.studyHabits}
                </p>
              </div>

              <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-purple-700" />
                  Cleanliness
                </div>
                <p className="mt-1 text-xs font-bold text-slate-950 sm:text-sm">
                  {preferences.cleanliness}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs lg:col-span-4">
            <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500">
              Jump directly to housing workflow tasks
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <Link
                href="/find-roommates"
                className="flex min-h-[36px] items-center justify-between rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-purple-800"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" />
                  Browse All Roommates
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/preferences"
                className="flex min-h-[36px] items-center justify-between rounded-lg border border-purple-200 bg-[#faf8ff] px-3 py-2 text-xs font-semibold text-purple-950 transition-colors hover:bg-purple-50"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-purple-700" />
                  Update Preferences
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-purple-700" />
              </Link>

              <Link
                href="/matches"
                className="flex min-h-[36px] items-center justify-between rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-purple-50"
              >
                <span className="flex items-center gap-2">
                  <Heart className="h-3.5 w-3.5 text-purple-700" />
                  Saved Favourites ({favouriteIds.length})
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>

              <Link
                href="/requests"
                className="flex min-h-[36px] items-center justify-between rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-purple-50"
              >
                <span className="flex items-center gap-2">
                  <Inbox className="h-3.5 w-3.5 text-purple-700" />
                  Review Requests ({pendingRequests})
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </section>

        {/* Recommended Roommates Section */}
        <section aria-label="Recommended Roommates">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-950">
                Recommended Roommates
              </h2>
              <p className="text-xs text-slate-500">
                Ranked profiles aligned with your lifestyle preferences
              </p>
            </div>
            <Link
              href="/find-roommates"
              className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>View All Candidates</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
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
