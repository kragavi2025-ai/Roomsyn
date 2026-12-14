"use client";

import {
  BookOpen,
  Building2,
  Check,
  Clock,
  Heart,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { RoommateCandidate } from "@/components/portal/PortalContext";

interface RoommateProfileModalProps {
  candidate: RoommateCandidate | null;
  isFavourite: boolean;
  requestSent: boolean;
  onClose: () => void;
  onToggleFavourite: (id: string) => void;
  onSendRequest: (candidate: RoommateCandidate) => void;
}

export function RoommateProfileModal({
  candidate,
  isFavourite,
  requestSent,
  onClose,
  onToggleFavourite,
  onSendRequest,
}: RoommateProfileModalProps) {
  if (!candidate) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="roommate-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
    >
      <div className="animate-fade-up w-full max-w-lg overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-purple-100 bg-[#faf8ff] px-6 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-sm font-bold text-white">
              {candidate.initials}
            </div>
            <div>
              <h2
                id="roommate-modal-title"
                className="font-display text-lg font-bold text-slate-950"
              >
                {candidate.name}
              </h2>
              <p className="text-xs font-medium text-slate-600">
                {candidate.academicYear} · {candidate.department}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-purple-100 hover:text-purple-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          {/* Compatibility Bar */}
          <div className="rounded-xl border border-purple-200/80 bg-purple-50/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-purple-950">
              <span>Sample Compatibility Score</span>
              <span className="text-sm font-bold text-purple-800">
                {candidate.compatibilityScore}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-purple-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800"
                style={{ width: `${candidate.compatibilityScore}%` }}
              />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              About Student (Sample Profile)
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {candidate.bio}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-purple-100 bg-[#faf8ff] px-3.5 py-2.5 text-xs font-medium text-purple-950">
            <Building2 className="h-4 w-4 text-purple-700" />
            <span>Preferred Hall: {candidate.preferredHall}</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-purple-100 p-3">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Clock className="h-3.5 w-3.5 text-purple-700" />
                Sleep Schedule
              </span>
              <p className="mt-1 font-semibold text-slate-900">
                {candidate.sleepSchedule}
              </p>
            </div>
            <div className="rounded-xl border border-purple-100 p-3">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Users className="h-3.5 w-3.5 text-purple-700" />
                Social Style
              </span>
              <p className="mt-1 font-semibold text-slate-900">
                {candidate.socialPreference}
              </p>
            </div>
            <div className="rounded-xl border border-purple-100 p-3">
              <span className="flex items-center gap-1.5 text-slate-500">
                <BookOpen className="h-3.5 w-3.5 text-purple-700" />
                Study Habits
              </span>
              <p className="mt-1 font-semibold text-slate-900">
                {candidate.studyHabits}
              </p>
            </div>
            <div className="rounded-xl border border-purple-100 p-3">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-purple-700" />
                Cleanliness
              </span>
              <p className="mt-1 font-semibold text-slate-900">
                {candidate.cleanliness}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {candidate.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-800"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col gap-2.5 border-t border-purple-100 bg-[#faf8ff] px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => onToggleFavourite(candidate.id)}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
              isFavourite
                ? "border-purple-300 bg-purple-100 text-purple-900"
                : "border-purple-200 bg-white text-slate-700 hover:bg-purple-50"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${
                isFavourite ? "fill-purple-700 text-purple-700" : ""
              }`}
            />
            <span>{isFavourite ? "Saved in Favourites" : "Add Favourite"}</span>
          </button>

          <button
            type="button"
            disabled={requestSent}
            onClick={() => onSendRequest(candidate)}
            className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              requestSent
                ? "bg-purple-100 text-purple-800"
                : "bg-purple-700 text-white hover:bg-purple-800"
            }`}
          >
            {requestSent ? (
              <>
                <Check className="h-4 w-4" />
                <span>Preview Request Added</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Send Pair Request (Preview)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
