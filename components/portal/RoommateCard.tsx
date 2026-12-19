"use client";

import {
  BookOpen,
  Building2,
  Clock,
  Eye,
  GraduationCap,
  Heart,
  Sparkles,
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
    <article className="flex flex-col justify-between rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs transition-all duration-200 hover:border-purple-300 hover:shadow-md hover:shadow-purple-950/5">
      <div>
        {/* Card Header: Avatar Initials, Name, Academic Year & Department, Favourite */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-700 to-violet-900 text-xs font-bold text-white shadow-xs">
              {candidate.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h2 className="truncate font-display text-sm font-bold leading-tight text-slate-950">
                  {candidate.name}
                </h2>
                {candidate.isRealStudent && (
                  <span className="shrink-0 rounded-full bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold text-purple-800">
                    Verified
                  </span>
                )}
              </div>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-slate-500">
                <GraduationCap className="h-3 w-3 shrink-0 text-purple-600" />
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
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              isFavourite
                ? "border-purple-300 bg-purple-50 text-purple-700"
                : "border-purple-100 bg-[#faf8ff] text-slate-400 hover:border-purple-200 hover:text-purple-700"
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${isFavourite ? "fill-purple-700" : ""}`}
            />
          </button>
        </div>

        {/* Compatibility Score + Progress Bar */}
        <div className="mt-3 rounded-lg border border-purple-100 bg-[#faf8ff] px-3 py-2">
          <div className="flex items-center justify-between text-xs leading-none">
            <span className="font-semibold text-purple-950">
              Compatibility
            </span>
            <span className="font-bold text-purple-800">
              {candidate.compatibilityScore}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
              style={{ width: `${candidate.compatibilityScore}%` }}
            />
          </div>
        </div>

        {/* Compact 2x2 Metadata Grid: Sleep, Study, Cleanliness, Hall */}
        <dl className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs">
          <div className="rounded-lg border border-purple-100/80 bg-white px-2.5 py-2">
            <dt className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
              <Clock className="h-3 w-3 shrink-0 text-purple-700" />
              Sleep
            </dt>
            <dd className="mt-0.5 truncate text-xs font-semibold text-slate-900">
              {candidate.sleepSchedule}
            </dd>
          </div>

          <div className="rounded-lg border border-purple-100/80 bg-white px-2.5 py-2">
            <dt className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
              <BookOpen className="h-3 w-3 shrink-0 text-purple-700" />
              Study
            </dt>
            <dd className="mt-0.5 truncate text-xs font-semibold text-slate-900">
              {candidate.studyHabits}
            </dd>
          </div>

          <div className="rounded-lg border border-purple-100/80 bg-white px-2.5 py-2">
            <dt className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
              <Sparkles className="h-3 w-3 shrink-0 text-purple-700" />
              Cleanliness
            </dt>
            <dd className="mt-0.5 truncate text-xs font-semibold text-slate-900">
              {candidate.cleanliness}
            </dd>
          </div>

          <div className="rounded-lg border border-purple-100/80 bg-white px-2.5 py-2">
            <dt className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
              <Building2 className="h-3 w-3 shrink-0 text-purple-700" />
              Hall
            </dt>
            <dd className="mt-0.5 truncate text-xs font-semibold text-slate-900">
              {candidate.preferredHall.replace(/\s*\(.*?\)/, "")}
            </dd>
          </div>
        </dl>

        {/* Compact Alignment Pills */}
        {candidate.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {candidate.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-800"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-purple-100 pt-3">
        <button
          type="button"
          onClick={() => onViewProfile(candidate)}
          className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-purple-700 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View Profile</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleFavourite(candidate.id)}
          className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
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
