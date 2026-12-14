"use client";

import {
  BookOpen,
  Clock,
  Eye,
  GraduationCap,
  Heart,
  Sparkles,
  Users,
} from "lucide-react";
import type { RoommateCandidate } from "@/components/portal/PortalContext";

interface RoommateCardProps {
  candidate: RoommateCandidate;
  isFavourite: boolean;
  onToggleFavourite: (id: string) => void;
  onViewProfile: (candidate: RoommateCandidate) => void;
}

export function RoommateCard({
  candidate,
  isFavourite,
  onToggleFavourite,
  onViewProfile,
}: RoommateCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs transition-all duration-200 hover:border-purple-300 hover:shadow-md hover:shadow-purple-950/5">
      <div>
        {/* Card Header: Avatar Initials, Name, Year, Favourite Toggle */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-700 to-violet-900 text-sm font-bold text-white shadow-xs">
              {candidate.initials}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-display text-base font-bold text-slate-950">
                {candidate.name}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-slate-500">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-purple-600" />
                <span className="truncate">
                  {candidate.academicYear} · {candidate.department}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavourite(candidate.id)}
            aria-label={
              isFavourite
                ? `Remove ${candidate.name} from favourites`
                : `Add ${candidate.name} to favourites`
            }
            aria-pressed={isFavourite}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isFavourite
                ? "border-purple-300 bg-purple-50 text-purple-700"
                : "border-purple-100 bg-[#faf8ff] text-slate-400 hover:border-purple-200 hover:text-purple-700"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavourite ? "fill-purple-700" : ""}`}
            />
          </button>
        </div>

        {/* Compatibility Score + Progress Bar */}
        <div className="mt-4 rounded-xl border border-purple-100 bg-[#faf8ff] p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-purple-950">
              Compatibility Score (Sample)
            </span>
            <span className="font-bold text-purple-800">
              {candidate.compatibilityScore}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
              style={{ width: `${candidate.compatibilityScore}%` }}
            />
          </div>
        </div>

        {/* Lifestyle Preference Grid */}
        <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-purple-100/80 bg-white p-2.5">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Clock className="h-3 w-3 text-purple-700" />
              Sleep Schedule
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {candidate.sleepSchedule}
            </dd>
          </div>

          <div className="rounded-xl border border-purple-100/80 bg-white p-2.5">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Users className="h-3 w-3 text-purple-700" />
              Social Style
            </dt>
            <dd className="mt-1 truncate font-semibold text-slate-900">
              {candidate.socialPreference}
            </dd>
          </div>

          <div className="rounded-xl border border-purple-100/80 bg-white p-2.5">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <BookOpen className="h-3 w-3 text-purple-700" />
              Study Habits
            </dt>
            <dd className="mt-1 truncate font-semibold text-slate-900">
              {candidate.studyHabits}
            </dd>
          </div>

          <div className="rounded-xl border border-purple-100/80 bg-white p-2.5">
            <dt className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Sparkles className="h-3 w-3 text-purple-700" />
              Cleanliness
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {candidate.cleanliness}
            </dd>
          </div>
        </dl>
      </div>

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center gap-2.5 border-t border-purple-100 pt-4">
        <button
          type="button"
          onClick={() => onViewProfile(candidate)}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-purple-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View Profile</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleFavourite(candidate.id)}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            isFavourite
              ? "border-purple-300 bg-purple-50 text-purple-900"
              : "border-purple-200 bg-white text-slate-700 hover:bg-purple-50"
          }`}
        >
          <Heart
            className={`h-3.5 w-3.5 ${
              isFavourite ? "fill-purple-700 text-purple-700" : ""
            }`}
          />
          <span>{isFavourite ? "Saved" : "Favourite"}</span>
        </button>
      </div>
    </article>
  );
}
