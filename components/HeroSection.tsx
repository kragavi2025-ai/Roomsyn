import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { DashboardPreview } from "@/components/DashboardPreview";

const HERO_HIGHLIGHTS = [
  "Lifestyle-first matching",
  "ML compatibility scoring",
  "Built for college hostels",
] as const;

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#f3edff] via-[#faf8ff] to-white pb-12 pt-7 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-16"
    >
      {/* Subtle CSS lavender radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-purple-300/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Value Proposition & CTAs */}
          <div className="lg:col-span-6">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-purple-200/90 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-purple-800 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-purple-600" />
              <span>Smart Hostel Roommate Matching System</span>
            </div>

            <h1 className="animate-fade-up-delay-1 mt-4 font-display text-[2rem] font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:mt-5 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.07]">
              Find Your Perfect{" "}
              <span className="bg-gradient-to-r from-purple-700 via-purple-800 to-violet-950 bg-clip-text text-transparent">
                Roommate Match.
              </span>
            </h1>

            <p className="animate-fade-up-delay-2 mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:mt-5 sm:text-lg">
              Skip random hostel room assignments. RoomSync evaluates your
              sleep schedule, study habits, cleanliness, and daily routines
              using machine learning to recommend college roommates you actually
              click with.
            </p>

            {/* Primary & Secondary CTAs: Full-width on mobile, inline on sm+ */}
            <div className="animate-fade-up-delay-2 mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center">
              <Link
                href="/get-started"
                className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-700 to-purple-800 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-purple-700/25 transition-all hover:from-purple-800 hover:to-violet-900 hover:shadow-lg hover:shadow-purple-800/30 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 sm:w-auto"
              >
                <span>Find My Match</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/#features"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-purple-200 bg-white px-6 py-3 text-sm font-semibold text-purple-900 shadow-xs transition-all hover:border-purple-300 hover:bg-purple-50/80 active:bg-purple-100/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 sm:w-auto"
              >
                Explore Features
              </Link>
            </div>

            {/* Compact Trust Pills */}
            <div className="mt-6 flex flex-wrap gap-2 sm:mt-8">
              {HERO_HIGHLIGHTS.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/70 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                  <span>{item}</span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/70 bg-purple-50/90 px-3 py-1.5 text-xs font-medium text-purple-900">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                <span>Sample Preview Ready</span>
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Dashboard Preview */}
          <div className="animate-fade-up-delay-1 lg:col-span-6">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
