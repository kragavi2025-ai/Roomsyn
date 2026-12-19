"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Search, Users } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import {
  type RoommateCandidate,
  usePortal,
} from "@/components/portal/PortalContext";
import { RoommateCard } from "@/components/portal/RoommateCard";
import { RoommateProfileModal } from "@/components/portal/RoommateProfileModal";

export function MatchesView() {
  const {
    candidates,
    favouriteIds,
    toggleFavourite,
    requests,
    sendPairRequest,
    group,
    leaveGroup,
  } = usePortal();

  const [selectedCandidate, setSelectedCandidate] =
    useState<RoommateCandidate | null>(null);

  const savedMatches = candidates.filter((c) => favouriteIds.includes(c.id));
  const groupMembers = group
    ? candidates.filter((c) => group.memberIds.includes(c.id))
    : [];

  return (
    <PortalShell
      title="My Matches"
      subtitle="Review your saved favourite roommates and any active roommate group preview."
      actions={
        <Link
          href="/find-roommates"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Find More Roommates</span>
        </Link>
      }
    >
      <div className="space-y-3.5">
        {/* Roommate Group Card */}
        <section className="rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                  {group ? group.name : "No Roommate Group Created Yet"}
                </h2>
                <p className="text-xs text-slate-500">
                  {group
                    ? `${groupMembers.length + 1} members · ${group.preferredHall}`
                    : "Create a roommate group from Find Roommates to pair before submitting your application."}
                </p>
              </div>
            </div>

            {group ? (
              <button
                type="button"
                onClick={leaveGroup}
                className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50"
              >
                Leave Group
              </button>
            ) : (
              <Link
                href="/find-roommates"
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-[#faf8ff] px-3 py-1.5 text-xs font-semibold text-purple-900 hover:bg-purple-50"
              >
                <span>Go to Find Roommates</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {group && groupMembers.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-purple-100 pt-3">
              {groupMembers.map((member) => (
                <div
                  key={member.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-purple-100 bg-[#faf8ff] px-2.5 py-1.5 text-xs font-semibold text-purple-950"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-purple-700 text-[10px] font-bold text-white">
                    {member.initials}
                  </span>
                  <span>{member.name}</span>
                  <span className="text-purple-700">
                    {member.compatibilityScore}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Favourites Grid */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Heart className="h-4 w-4 fill-purple-700 text-purple-700" />
            <h2 className="font-display text-base font-bold text-slate-950">
              Saved Favourites ({savedMatches.length})
            </h2>
          </div>

          {savedMatches.length > 0 ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {savedMatches.map((candidate) => (
                <RoommateCard
                  key={candidate.id}
                  candidate={candidate}
                  isFavourite={true}
                  onToggleFavourite={toggleFavourite}
                  onViewProfile={setSelectedCandidate}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-purple-200/75 bg-white p-6 text-center">
              <p className="font-display text-sm font-bold text-slate-900">
                You haven&apos;t saved any favourites yet
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Browse candidates on Find Roommates and click Favourite to
                shortlist potential roommates.
              </p>
              <Link
                href="/find-roommates"
                className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
              >
                <span>Browse Roommates</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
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
