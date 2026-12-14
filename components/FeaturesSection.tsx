import { HeartHandshake, SlidersHorizontal, Sparkles } from "lucide-react";

interface FeatureItem {
  title: string;
  description: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
  visual: "habits" | "scores" | "living";
}

const FEATURES: FeatureItem[] = [
  {
    title: "Lifestyle Matching",
    description:
      "Compare the everyday habits that shape hostel comfort—from bedtime routines and study silence to cleanliness expectations and visitor preferences.",
    highlights: ["Sleep & wake cycles", "Study environment", "Cleanliness"],
    icon: SlidersHorizontal,
    visual: "habits",
  },
  {
    title: "Smart Recommendations",
    description:
      "Machine learning compatibility models evaluate multi-factor preference alignment so you receive ranked roommate matches with clear score breakdowns.",
    highlights: ["Weighted scoring", "Transparent match %", "Top-fit ranking"],
    icon: Sparkles,
    visual: "scores",
  },
  {
    title: "Better Living Experience",
    description:
      "Reduce early-semester friction and room-swap stress by moving in with someone who shares your rhythm, boundaries, and campus living goals.",
    highlights: ["Fewer conflicts", "Aligned quiet hours", "Supportive space"],
    icon: HeartHandshake,
    visual: "living",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-16 bg-white py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-purple-800">
            Features
          </span>
          <h2 className="mt-3.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Built around how students actually live
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">
            Every recommendation balances daily routines and personal comfort so
            your hostel room feels like a place to thrive.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            const tabletSpanClass =
              index === 2 ? "sm:col-span-2 lg:col-span-1" : "";

            return (
              <article
                key={feature.title}
                className={`${tabletSpanClass} group relative flex flex-col justify-between rounded-2xl border border-purple-100 bg-gradient-to-b from-white to-[#faf8ff] p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg hover:shadow-purple-950/5 sm:p-6`}
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700 ring-1 ring-purple-200/70 transition-colors duration-300 group-hover:bg-purple-700 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-slate-950 sm:text-xl">
                    {feature.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>

                  {/* CSS Data/UI Illustration Block */}
                  <FeatureVisualCard variant={feature.visual} />
                </div>

                <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-purple-100/80 pt-4">
                  {feature.highlights.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-800"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FeatureVisualCard({
  variant,
}: {
  variant: FeatureItem["visual"];
}) {
  if (variant === "habits") {
    return (
      <div
        aria-hidden="true"
        className="mt-5 rounded-xl border border-purple-100 bg-white p-3"
      >
        <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-semibold">
          <div className="rounded-lg bg-purple-700 px-2 py-1.5 text-white">
            11 PM Sleep
          </div>
          <div className="rounded-lg bg-purple-100 px-2 py-1.5 text-purple-900">
            Quiet Study
          </div>
          <div className="rounded-lg bg-purple-50 px-2 py-1.5 text-purple-800 ring-1 ring-purple-100">
            Tidy Desk
          </div>
        </div>
      </div>
    );
  }

  if (variant === "scores") {
    return (
      <div
        aria-hidden="true"
        className="mt-5 space-y-2 rounded-xl border border-purple-100 bg-white p-3"
      >
        {[
          { label: "AM", pct: 96 },
          { label: "RK", pct: 91 },
          { label: "KS", pct: 88 },
        ].map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span className="w-6 text-[11px] font-bold text-purple-900">
              {row.label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-purple-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800"
                style={{ width: `${row.pct}%` }}
              />
            </div>
            <span className="w-8 text-right text-[11px] font-semibold text-purple-800">
              {row.pct}%
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-5 rounded-xl border border-purple-100 bg-white p-3"
    >
      <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
        <span>Morning</span>
        <span>Study</span>
        <span>Lights Out</span>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        <span className="h-2 flex-1 rounded-full bg-purple-300" />
        <span className="h-2 flex-1 rounded-full bg-purple-600" />
        <span className="h-2 flex-1 rounded-full bg-purple-900" />
      </div>
    </div>
  );
}
