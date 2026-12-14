"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from "lucide-react";

interface SampleRoommate {
  id: string;
  initials: string;
  name: string;
  program: string;
  hostelBlock: string;
  score: number;
  category: "early" | "quiet";
  tags: string[];
  metrics: {
    sleep: number;
    cleanliness: number;
    study: number;
    quiet: number;
  };
  highlight: string;
}

const SAMPLE_MATCHES: SampleRoommate[] = [
  {
    id: "aarav",
    initials: "AM",
    name: "Aarav Mehta",
    program: "B.Tech CS · Year 2",
    hostelBlock: "Block B · Twin",
    score: 96,
    category: "early",
    tags: ["Early Riser", "Neat Space", "Quiet Hours"],
    metrics: {
      sleep: 98,
      cleanliness: 95,
      study: 94,
      quiet: 97,
    },
    highlight: "Sleeps by 11:00 PM · Prefers calm desk study after 8 PM",
  },
  {
    id: "rohan",
    initials: "RK",
    name: "Rohan Kulkarni",
    program: "B.Sc Data Science · Year 2",
    hostelBlock: "Block A · Twin",
    score: 91,
    category: "quiet",
    tags: ["Focused Study", "Organized", "Low Noise"],
    metrics: {
      sleep: 89,
      cleanliness: 94,
      study: 92,
      quiet: 95,
    },
    highlight: "Uses headphones during late study · Keeps shared desk tidy",
  },
  {
    id: "kabir",
    initials: "KS",
    name: "Kabir Sharma",
    program: "B.Des Design · Year 1",
    hostelBlock: "Block C · Twin",
    score: 88,
    category: "early",
    tags: ["Balanced Routine", "Morning Gym", "Friendly"],
    metrics: {
      sleep: 90,
      cleanliness: 87,
      study: 86,
      quiet: 89,
    },
    highlight: "Active mornings · Respects quiet exam weeks and shared space",
  },
];

type FilterTab = "all" | "early" | "quiet";

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All Samples" },
  { id: "early", label: "Early Risers" },
  { id: "quiet", label: "Quiet Study" },
];

export function DashboardPreview() {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [selectedId, setSelectedId] = useState<string>("aarav");

  const visibleMatches =
    filter === "all"
      ? SAMPLE_MATCHES
      : SAMPLE_MATCHES.filter((match) => match.category === filter);

  const activeMatch =
    visibleMatches.find((m) => m.id === selectedId) ?? visibleMatches[0];

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      {/* Ambient soft lavender glow behind dashboard frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-tr from-purple-300/45 via-violet-200/40 to-indigo-100/40 blur-2xl"
      />

      <div className="overflow-hidden rounded-2xl border border-purple-200/90 bg-white shadow-xl shadow-purple-950/10 ring-1 ring-purple-900/5">
        {/* Window Chrome Header */}
        <div className="flex items-center justify-between gap-2 border-b border-purple-100 bg-gradient-to-r from-[#f7f3ff] to-white px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-purple-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-purple-200" />
            </div>
            <span className="text-xs font-semibold tracking-tight text-slate-900">
              RoomSync Match Dashboard
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-800">
            <Sparkles className="h-3 w-3 text-purple-600" />
            Sample Scores
          </span>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-3 divide-x divide-purple-100 border-b border-purple-100 bg-[#faf8ff] text-center">
          <div className="px-2 py-2.5">
            <p className="text-xs font-bold text-purple-900 sm:text-sm">96%</p>
            <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Top Match
            </p>
          </div>
          <div className="px-2 py-2.5">
            <p className="text-xs font-bold text-purple-900 sm:text-sm">
              4 Signals
            </p>
            <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Habit Factors
            </p>
          </div>
          <div className="px-2 py-2.5">
            <p className="text-xs font-bold text-purple-900 sm:text-sm">
              Twin Room
            </p>
            <p className="text-[10px] font-medium text-slate-500 sm:text-[11px]">
              Hostel Block
            </p>
          </div>
        </div>

        {/* Filter & Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-purple-50 bg-white px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div
            role="tablist"
            aria-label="Filter sample roommate matches"
            className="inline-flex w-full rounded-xl bg-purple-50/90 p-1 sm:w-auto"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setFilter(tab.id);
                    const nextList =
                      tab.id === "all"
                        ? SAMPLE_MATCHES
                        : SAMPLE_MATCHES.filter((m) => m.category === tab.id);
                    if (nextList[0]) {
                      setSelectedId(nextList[0].id);
                    }
                  }}
                  className={`min-h-[34px] flex-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-all sm:flex-initial ${
                    isActive
                      ? "bg-white text-purple-900 shadow-xs"
                      : "text-slate-600 hover:text-purple-800"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex">
            <SlidersHorizontal className="h-3.5 w-3.5 text-purple-600" />
            <span>Tap a profile to inspect</span>
          </div>
        </div>

        {/* Match List */}
        <div className="space-y-2.5 p-3.5 sm:p-5">
          {visibleMatches.map((match) => {
            const isSelected = activeMatch?.id === match.id;
            return (
              <button
                key={match.id}
                type="button"
                onClick={() => setSelectedId(match.id)}
                className={`w-full rounded-xl border p-3 text-left transition-all active:scale-[0.995] sm:p-3.5 ${
                  isSelected
                    ? "border-purple-400 bg-purple-50/70 shadow-xs ring-1 ring-purple-300/70"
                    : "border-purple-100 bg-white hover:border-purple-200 hover:bg-[#faf8ff]"
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                        isSelected
                          ? "bg-purple-700 text-white shadow-xs"
                          : "bg-purple-100 text-purple-900"
                      }`}
                    >
                      {match.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {match.name}
                        </p>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-purple-600" />
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {match.program}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="inline-flex items-center rounded-full bg-purple-700 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                      {match.score}% Match
                    </span>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {match.hostelBlock}
                    </p>
                  </div>
                </div>

                {/* Inline Match Bar & Tags */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {match.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-purple-100 bg-white px-2 py-0.5 text-[11px] font-medium text-purple-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-purple-100 sm:block"
                  >
                    <div
                      className="h-full rounded-full bg-purple-700"
                      style={{ width: `${match.score}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}

          {/* Selected Profile Breakdown with SVG Score Ring */}
          {activeMatch && (
            <div className="mt-2 rounded-xl border border-purple-200/80 bg-[#faf8ff] p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold text-purple-950">
                    Habit Breakdown · {activeMatch.name}
                  </span>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    {activeMatch.highlight}
                  </p>
                </div>
                <ScoreRing score={activeMatch.score} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <MetricBar
                  icon={<Clock className="h-3 w-3 text-purple-700" />}
                  label="Sleep"
                  value={activeMatch.metrics.sleep}
                />
                <MetricBar
                  icon={<Sparkles className="h-3 w-3 text-purple-700" />}
                  label="Tidy"
                  value={activeMatch.metrics.cleanliness}
                />
                <MetricBar
                  icon={<BookOpen className="h-3 w-3 text-purple-700" />}
                  label="Study"
                  value={activeMatch.metrics.study}
                />
                <MetricBar
                  icon={<Volume2 className="h-3 w-3 text-purple-700" />}
                  label="Quiet"
                  value={activeMatch.metrics.quiet}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Docked Alignment Footer Pill (zero negative margin overflow) */}
      <div className="animate-float-slow mt-3 flex items-center justify-between rounded-xl border border-purple-200/80 bg-white/95 px-4 py-2.5 shadow-sm shadow-purple-900/5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
            <Volume2 className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Quiet Hours & Routine Synced
            </p>
            <p className="text-[11px] text-slate-500">
              Sample compatibility preview across 4 habit signals
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700">
          High Fit
        </span>
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div
      className="relative flex h-12 w-12 shrink-0 items-center justify-center"
      aria-label={`${score}% overall match score`}
    >
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="#EDE9FE"
          strokeWidth="4.5"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="#6D28D9"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-purple-950">
        {score}%
      </span>
    </div>
  );
}

interface MetricBarProps {
  icon: React.ReactNode;
  label: string;
  value: number;
}

function MetricBar({ icon, label, value }: MetricBarProps) {
  return (
    <div className="rounded-lg bg-white p-2 ring-1 ring-purple-100">
      <div className="flex items-center justify-between text-[11px] font-medium text-slate-700">
        <span className="inline-flex items-center gap-1">
          {icon}
          {label}
        </span>
        <span className="font-semibold text-purple-800">{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-500"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
