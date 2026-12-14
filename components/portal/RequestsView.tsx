"use client";

import Link from "next/link";
import { Check, Inbox, Search, X } from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";

export function RequestsView() {
  const { requests, updateRequestStatus } = usePortal();

  return (
    <PortalShell
      title="My Requests"
      subtitle="Manage incoming and outgoing roommate pairing requests (sample UI preview)."
      actions={
        <Link
          href="/find-roommates"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Find Roommates</span>
        </Link>
      }
    >
      <div className="space-y-4">
        {requests.map((req) => (
          <article
            key={req.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-xs font-bold text-white">
                {req.initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-slate-950">
                    {req.studentName}
                  </h2>
                  <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800">
                    {req.direction} · {req.type}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      req.status === "Accepted"
                        ? "bg-emerald-50 text-emerald-700"
                        : req.status === "Declined" || req.status === "Withdrawn"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-purple-100 text-purple-900"
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {req.academicYear} · {req.submittedLabel}
                </p>
                <p className="mt-2 text-sm text-slate-700">{req.message}</p>
              </div>
            </div>

            {req.status === "Pending" && (
              <div className="flex shrink-0 items-center gap-2">
                {req.direction === "Incoming" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => updateRequestStatus(req.id, "Accepted")}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-purple-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-800"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Accept</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRequestStatus(req.id, "Declined")}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Decline</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(req.id, "Withdrawn")}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Withdraw</span>
                  </button>
                )}
              </div>
            )}
          </article>
        ))}

        {requests.length === 0 && (
          <div className="rounded-2xl border border-purple-200/75 bg-white p-10 text-center">
            <Inbox className="mx-auto h-8 w-8 text-purple-400" />
            <p className="mt-3 font-display text-base font-bold text-slate-900">
              No requests right now
            </p>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
