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
  Heart,
  Inbox,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Users,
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
    profile,
    preferences,
    candidates,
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
      <div className="space-y-6">
        {/* Top Status Cards Grid */}
        <section
          aria-label="Application and Matching Overview"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {/* Profile Completion Card */}
          <div className="rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                Profile Completion
              </span>
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-900">
                {profileCompletionPct}%
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-purple-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
                style={{ width: `${profileCompletionPct}%` }}
              />
            </div>

            <ul className="mt-3.5 space-y-1.5">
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
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>Review My Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Hostel Application Status Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  Hostel Application
                </span>
                <Building2 className="h-4 w-4 text-purple-700" />
              </div>

              <p className="mt-2.5 font-display text-lg font-bold text-slate-950">
                {applicationStatus.stage}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Step {applicationStatus.step} of {applicationStatus.totalSteps} ·{" "}
                {applicationStatus.preferredHall}
              </p>

              <div className="mt-3 inline-flex rounded-lg border border-purple-100 bg-[#faf8ff] px-2.5 py-1 text-xs font-medium text-purple-900">
                {applicationStatus.roomType}
              </div>
            </div>

            <Link
              href="/room-application"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>Manage Application</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Roommate Matching Status Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
                  Roommate Matching
                </span>
                <UserCheck className="h-4 w-4 text-purple-700" />
              </div>

              <p className="mt-2.5 font-display text-lg font-bold text-slate-950">
                {group ? `Group: ${group.name}` : "Browsing Sample Matches"}
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-2.5">
                  <p className="text-lg font-bold text-purple-900">
                    {favouriteIds.length}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">
                    Saved Favourites
                  </p>
                </div>
                <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-2.5">
                  <p className="text-lg font-bold text-purple-900">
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
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>View My Matches</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Lifestyle Preference Summary + Quick Actions */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Lifestyle Preference Summary */}
          <div className="rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 sm:text-lg">
                  Lifestyle Preference Summary
                </h2>
                <p className="text-xs text-slate-500">
                  Used to filter and compare sample roommate profiles in this
                  portal
                </p>
              </div>
              <Link
                href="/preferences"
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-[#faf8ff] px-3 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-purple-700" />
                <span>Edit Preferences</span>
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-purple-700" />
                  Sleep Schedule
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-950">
                  {preferences.sleepSchedule}
                </p>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Users className="h-3.5 w-3.5 text-purple-700" />
                  Social Style
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-950">
                  {preferences.socialPreference}
                </p>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-purple-700" />
                  Study Habits
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-950">
                  {preferences.studyHabits}
                </p>
              </div>

              <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-purple-700" />
                  Cleanliness
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-950">
                  {preferences.cleanliness}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs lg:col-span-4">
            <h2 className="font-display text-base font-bold text-slate-950 sm:text-lg">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500">
              Jump directly to key housing workflow tasks
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              <Link
                href="/find-roommates"
                className="flex min-h-[42px] items-center justify-between rounded-xl bg-purple-700 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-purple-800"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  Browse All Roommates
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                href="/preferences"
                className="flex min-h-[42px] items-center justify-between rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-xs font-semibold text-purple-950 transition-colors hover:bg-purple-50"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-purple-700" />
                  Update Preferences
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-purple-700" />
              </Link>

              <Link
                href="/matches"
                className="flex min-h-[42px] items-center justify-between rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-purple-50"
              >
                <span className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-purple-700" />
                  Saved Favourites ({favouriteIds.length})
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>

              <Link
                href="/requests"
                className="flex min-h-[42px] items-center justify-between rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-purple-50"
              >
                <span className="flex items-center gap-2">
                  <Inbox className="h-4 w-4 text-purple-700" />
                  Review Requests ({pendingRequests})
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </section>

        {/* Recommended Roommates Section */}
        <section aria-label="Recommended Roommates">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950">
                Recommended Roommates (Sample Preview)
              </h2>
              <p className="text-xs text-slate-500">
                Ranked sample profiles aligned with your lifestyle preferences
              </p>
            </div>
            <Link
              href="/find-roommates"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-purple-900"
            >
              <span>View All Candidates</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
