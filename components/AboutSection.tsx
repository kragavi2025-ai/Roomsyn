import Link from "next/link";
import { ArrowRight, BrainCircuit, Building2, ShieldCheck } from "lucide-react";

const ABOUT_PILLARS = [
  {
    icon: Building2,
    title: "Purpose-Built for Hostels",
    detail:
      "Tailored specifically to college dormitories and shared hostel blocks rather than generic off-campus apartment listings.",
  },
  {
    icon: BrainCircuit,
    title: "ML-Assisted Compatibility",
    detail:
      "Designed to combine structured lifestyle attributes with machine learning similarity scoring for smarter room pairings.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Criteria",
    detail:
      "Students see why two profiles align across sleep, study, and cleanliness metrics before deciding to connect.",
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-16 bg-white py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-purple-800">
              About RoomSync
            </span>
            <h2 className="mt-3.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Thoughtful hostel matching starts with shared habits
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:mt-4 sm:text-base">
              College life is challenging enough without clashing sleep schedules
              or mismatched study spaces. RoomSync is designed to give students
              and hostel communities a modern, data-informed way to pair
              compatible roommates from day one.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:col-span-7">
            {ABOUT_PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              const tabletSpanClass =
                index === 2 ? "sm:col-span-2 md:col-span-1" : "";

              return (
                <div
                  key={pillar.title}
                  className={`${tabletSpanClass} rounded-2xl border border-purple-100 bg-[#faf8ff] p-5 transition-colors hover:border-purple-200 sm:p-6`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="relative mt-10 overflow-hidden rounded-2xl bg-gradient-to-br from-purple-800 via-purple-900 to-violet-950 px-5 py-8 text-white shadow-xl shadow-purple-950/15 sm:mt-14 sm:rounded-3xl sm:px-10 sm:py-12">
          {/* Subtle CSS geometric accent rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-purple-400/20 bg-purple-500/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-16 h-40 w-40 rounded-full border border-purple-300/15"
          />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center lg:gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-xl font-bold tracking-tight sm:text-3xl">
                Ready to discover a better hostel living experience?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-purple-100/90 sm:text-base">
                Explore the RoomSync preference preview and see how lifestyle
                attributes come together to score roommate compatibility.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
              <Link
                href="/get-started"
                className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-purple-900 shadow-sm transition-all hover:bg-purple-50 active:scale-[0.99] sm:w-auto"
              >
                <span>Find My Match</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-purple-400/40 bg-purple-800/40 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800/70 sm:w-auto"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
