"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  RotateCcw,
  Search,
  Users,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import {
  type RoommateCandidate,
  usePortal,
} from "@/components/portal/PortalContext";
import { RoommateCard } from "@/components/portal/RoommateCard";
import { RoommateProfileModal } from "@/components/portal/RoommateProfileModal";

const SLEEP_FILTERS = ["All", "Early Riser", "Balanced", "Night Owl"] as const;
const SOCIAL_FILTERS = [
  "All",
  "Quiet & Independent",
  "Moderately Social",
  "Social & Outgoing",
] as const;
const STUDY_FILTERS = [
  "All",
  "Silent Room Study",
  "Headphones / Desk",
  "Library Focused",
] as const;
const CLEANLINESS_FILTERS = [
  "All",
  "Very Neat",
  "Organized",
  "Relaxed",
] as const;

export function FindRoommatesView() {
  const {
    isAuthenticated,
    isLoadingStudents,
    profile,
    candidates,
    favouriteIds,
    toggleFavourite,
    requests,
    sendPairRequest,
    group,
    createGroup,
    leaveGroup,
  } = usePortal();

  const [query, setQuery] = useState("");
  const [sleepFilter, setSleepFilter] = useState<string>("All");
  const [socialFilter, setSocialFilter] = useState<string>("All");
  const [studyFilter, setStudyFilter] = useState<string>("All");
  const [cleanlinessFilter, setCleanlinessFilter] = useState<string>("All");
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  const [selectedCandidate, setSelectedCandidate] =
    useState<RoommateCandidate | null>(null);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState("Block B Study Pair");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(
    favouriteIds.slice(0, 1)
  );

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((c) => {
      if (onlyFavourites && !favouriteIds.includes(c.id)) return false;
      if (sleepFilter !== "All" && c.sleepSchedule !== sleepFilter) return false;
      if (socialFilter !== "All" && c.socialPreference !== socialFilter)
        return false;
      if (studyFilter !== "All" && c.studyHabits !== studyFilter) return false;
      if (cleanlinessFilter !== "All" && c.cleanliness !== cleanlinessFilter)
        return false;
      if (q) {
        const matchesQuery =
          c.name.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          c.academicYear.toLowerCase().includes(q) ||
          c.preferredHall.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [
    candidates,
    cleanlinessFilter,
    favouriteIds,
    onlyFavourites,
    query,
    sleepFilter,
    socialFilter,
    studyFilter,
  ]);

  const resetFilters = () => {
    setQuery("");
    setSleepFilter("All");
    setSocialFilter("All");
    setStudyFilter("All");
    setCleanlinessFilter("All");
    setOnlyFavourites(false);
  };

  const toggleGroupMember = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <PortalShell
      title="Find Roommates"
      subtitle="Search and filter registered university student profiles by lifestyle habits, save favourites, or form a roommate group."
      actions={
        <>
          <button
            type="button"
            onClick={() => setGroupModalOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-100"
          >
            <Users className="h-3.5 w-3.5 text-purple-700" />
            <span>Create Roommate Group</span>
          </button>

          <Link
            href="/preferences"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
          >
            <span>Continue</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </>
      }
    >
      <div className="space-y-3.5">
        {/* Active Group Banner */}
        {group && (
          <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-purple-300 bg-purple-50/80 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
              <div>
                <p className="text-xs font-bold text-purple-950 sm:text-sm">
                  Roommate Group Active: {group.name}
                </p>
                <p className="text-xs text-purple-800">
                  {group.memberIds.length + 1} members · Preferred Hall:{" "}
                  {group.preferredHall}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/matches"
                className="rounded-lg bg-purple-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
              >
                View Group
              </Link>
              <button
                type="button"
                onClick={leaveGroup}
                className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50"
              >
                Disband
              </button>
            </div>
          </div>
        )}

        {/* Search & Lifestyle Filter Bar */}
        <section
          aria-label="Roommate Search and Filters"
          className="rounded-xl border border-purple-200/75 bg-white p-3.5 shadow-xs sm:p-4"
        >
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by student name, department, year, or hall..."
                aria-label="Search roommates"
                className="min-h-[38px] w-full rounded-lg border border-purple-200 bg-[#faf8ff] py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none sm:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyFavourites((prev) => !prev)}
                aria-pressed={onlyFavourites}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  onlyFavourites
                    ? "border-purple-700 bg-purple-700 text-white"
                    : "border-purple-200 bg-white text-slate-700 hover:bg-purple-50"
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    onlyFavourites ? "fill-white" : "text-purple-700"
                  }`}
                />
                <span>Favourites ({favouriteIds.length})</span>
              </button>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-purple-50"
              >
                <RotateCcw className="h-3.5 w-3.5 text-purple-700" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Lifestyle Select Filters */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
            <FilterSelect
              label="Sleep Schedule"
              value={sleepFilter}
              onChange={setSleepFilter}
              options={SLEEP_FILTERS}
            />
            <FilterSelect
              label="Social Preference"
              value={socialFilter}
              onChange={setSocialFilter}
              options={SOCIAL_FILTERS}
            />
            <FilterSelect
              label="Study Habits"
              value={studyFilter}
              onChange={setStudyFilter}
              options={STUDY_FILTERS}
            />
            <FilterSelect
              label="Cleanliness"
              value={cleanlinessFilter}
              onChange={setCleanlinessFilter}
              options={CLEANLINESS_FILTERS}
            />
          </div>
        </section>

        {/* Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <p className="text-xs font-medium text-slate-600">
            Showing{" "}
            <span className="font-bold text-purple-950">
              {filteredCandidates.length}
            </span>{" "}
            of {candidates.length} student profiles
          </p>
          <span className="text-[11px] text-slate-500">
            Sorted by compatibility score
          </span>
        </div>

        {/* Responsive Roommate Cards Grid */}
        {filteredCandidates.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {filteredCandidates.map((candidate) => (
              <RoommateCard
                key={candidate.id}
                candidate={candidate}
                isFavourite={favouriteIds.includes(candidate.id)}
                onToggleFavourite={toggleFavourite}
                onViewProfile={setSelectedCandidate}
              />
            ))}
          </div>
        ) : candidates.length === 0 ? (
          <div className="rounded-xl border border-dashed border-purple-200 bg-white p-8 text-center">
            <Users className="mx-auto h-8 w-8 text-purple-500" />
            <p className="mt-2.5 font-display text-sm font-bold text-slate-900">
              {isLoadingStudents
                ? "Loading student profiles from Supabase..."
                : !isAuthenticated
                  ? "Sign in to browse registered roommates"
                  : "No real student profiles found yet"}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {!isAuthenticated
                ? "Authenticated students can search and filter real student profiles synced with Supabase."
                : "Other students will appear here once they create a Student account in Supabase."}
            </p>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
              >
                <span>Sign In</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-purple-200/75 bg-white p-6 text-center">
            <p className="font-display text-sm font-bold text-slate-900">
              No matching student profiles
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Try clearing one or more lifestyle filters or changing your search
              query.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}

        {/* Compact Action Footer */}
        <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-purple-200/80 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:px-4">
          <p className="text-xs text-slate-600">
            Shortlist favourites, optionally create a roommate group, and
            continue to your Roommate Preferences.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setGroupModalOpen(true)}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-100 sm:w-auto"
            >
              <Users className="h-3.5 w-3.5 text-purple-700" />
              <span>Create Roommate Group</span>
            </button>
            <Link
              href="/preferences"
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-purple-700 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800 sm:w-auto"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* View Profile Modal */}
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

      {/* Create Roommate Group Modal */}
      {groupModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-group-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
        >
          <div className="animate-fade-up w-full max-w-md overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-100 bg-[#faf8ff] px-5 py-4">
              <div>
                <h2
                  id="create-group-title"
                  className="font-display text-base font-bold text-slate-950"
                >
                  Create Roommate Group
                </h2>
                <p className="text-xs text-slate-500">
                  Select registered students to bundle into a roommate group.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGroupModalOpen(false)}
                aria-label="Close group dialog"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-purple-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label
                  htmlFor="group-name-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Group Name
                </label>
                <input
                  id="group-name-input"
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Include Roommates
                </p>
                <div className="mt-2 max-h-48 space-y-2 overflow-y-auto pr-1">
                  {candidates.map((cand) => {
                    const checked = selectedMemberIds.includes(cand.id);
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => toggleGroupMember(cand.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                          checked
                            ? "border-purple-500 bg-purple-50 text-purple-950"
                            : "border-purple-100 bg-white text-slate-700 hover:bg-purple-50/50"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-700 text-[11px] font-bold text-white">
                            {cand.initials}
                          </span>
                          <span>
                            <span className="block font-semibold">
                              {cand.name}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {cand.compatibilityScore}% Match
                            </span>
                          </span>
                        </span>
                        <span
                          className={`h-4 w-4 rounded border ${
                            checked
                              ? "border-purple-700 bg-purple-700"
                              : "border-slate-300 bg-white"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-purple-100 bg-[#faf8ff] px-5 py-3.5">
              <button
                type="button"
                onClick={() => setGroupModalOpen(false)}
                className="rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  createGroup(
                    groupName.trim() || "Hostel Roommate Group",
                    selectedMemberIds,
                    profile.preferredHall
                  );
                  setGroupModalOpen(false);
                }}
                className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
              >
                Save Group Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}

function FilterSelect({ label, value, onChange, options }: FilterSelectProps) {
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 min-h-[36px] w-full rounded-lg border border-purple-200 bg-[#faf8ff] px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
