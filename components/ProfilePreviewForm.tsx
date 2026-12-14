"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Info,
  Sparkles,
  Volume2,
} from "lucide-react";

const SLEEP_OPTIONS = [
  "Early Riser (Before 11 PM)",
  "Balanced (11 PM – 12:30 AM)",
  "Night Owl (After 12:30 AM)",
] as const;

const STUDY_OPTIONS = [
  "Quiet Room Study",
  "Headphones / Music",
  "Library / Common Room",
] as const;

const CLEANLINESS_OPTIONS = [
  "Very Tidy",
  "Moderately Organized",
  "Relaxed",
] as const;

const NOISE_OPTIONS = [
  "Strictly Quiet",
  "Moderate Conversation",
  "Flexible",
] as const;

export function ProfilePreviewForm() {
  const [sleep, setSleep] = useState<string>(SLEEP_OPTIONS[0]);
  const [study, setStudy] = useState<string>(STUDY_OPTIONS[0]);
  const [cleanliness, setCleanliness] = useState<string>(CLEANLINESS_OPTIONS[0]);
  const [noise, setNoise] = useState<string>(NOISE_OPTIONS[0]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Interactive Preference Selector */}
      <div className="rounded-2xl border border-purple-200/80 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
        <div className="flex items-start gap-2.5 rounded-xl border border-purple-200 bg-purple-50/70 p-3.5 text-xs leading-relaxed text-purple-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <p>
            Interactive frontend preview: select sample lifestyle preferences
            below to see how your RoomSync profile card is structured. Machine
            learning matching and backend saving will be added in a future
            milestone.
          </p>
        </div>

        <div className="mt-7 space-y-6">
          <OptionGroup
            icon={<Clock className="h-4 w-4 text-purple-700" />}
            label="Sleep Schedule"
            options={SLEEP_OPTIONS}
            selected={sleep}
            onSelect={setSleep}
          />

          <OptionGroup
            icon={<BookOpen className="h-4 w-4 text-purple-700" />}
            label="Study Habit"
            options={STUDY_OPTIONS}
            selected={study}
            onSelect={setStudy}
          />

          <OptionGroup
            icon={<Sparkles className="h-4 w-4 text-purple-700" />}
            label="Cleanliness Standard"
            options={CLEANLINESS_OPTIONS}
            selected={cleanliness}
            onSelect={setCleanliness}
          />

          <OptionGroup
            icon={<Volume2 className="h-4 w-4 text-purple-700" />}
            label="Room Noise Preference"
            options={NOISE_OPTIONS}
            selected={noise}
            onSelect={setNoise}
          />
        </div>
      </div>

      {/* Live Profile Card Summary */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 rounded-2xl border border-purple-200/80 bg-[#faf8ff] p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-800">
              Profile Summary Preview
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-semibold text-purple-800">
              <CheckCircle2 className="h-3 w-3" />
              Ready for Matching
            </span>
          </div>

          <h2 className="mt-4 font-display text-xl font-bold text-slate-950">
            Your Hostel Lifestyle Card
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            These lifestyle signals will guide roommate compatibility scoring
            once the matching engine is connected.
          </p>

          <dl className="mt-6 space-y-3">
            <SummaryRow term="Sleep Schedule" value={sleep} />
            <SummaryRow term="Study Habit" value={study} />
            <SummaryRow term="Cleanliness" value={cleanliness} />
            <SummaryRow term="Noise Tolerance" value={noise} />
          </dl>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/#features"
              className="inline-flex items-center justify-center rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-purple-800"
            >
              Explore Matching Features
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-sm font-semibold text-purple-900 transition-colors hover:bg-purple-50"
            >
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

interface OptionGroupProps {
  icon: React.ReactNode;
  label: string;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}

function OptionGroup({
  icon,
  label,
  options,
  selected,
  onSelect,
}: OptionGroupProps) {
  return (
    <div>
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-all sm:text-sm ${
                isSelected
                  ? "border-purple-700 bg-purple-700 text-white shadow-xs"
                  : "border-purple-200 bg-white text-slate-700 hover:border-purple-300 hover:bg-purple-50/70"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SummaryRow({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-purple-100 bg-white px-4 py-3">
      <dt className="text-xs font-medium text-slate-500">{term}</dt>
      <dd className="text-right text-xs font-semibold text-purple-950">
        {value}
      </dd>
    </div>
  );
}
