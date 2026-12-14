import Link from "next/link";
import { ArrowRight, Sliders, UserPlus, Users } from "lucide-react";

interface StepItem {
  step: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: StepItem[] = [
  {
    step: "01",
    title: "Create Profile",
    description:
      "Add your college program, hostel block preferences, and everyday living habits in a quick guided setup.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Match Preferences",
    description:
      "Specify what matters most to you—sleep timings, study noise tolerance, cleanliness, and shared-space boundaries.",
    icon: Sliders,
  },
  {
    step: "03",
    title: "Discover Roommates",
    description:
      "Explore curated roommate recommendations ranked by compatibility scores and transparent lifestyle alignment.",
    icon: Users,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-y border-purple-100/80 bg-[#f6f3ff]/85 py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-purple-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-purple-800">
            How It Works
          </span>
          <h2 className="mt-3.5 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            From profile setup to compatible roommate in three steps
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-lg">
            A structured workflow designed to take the guesswork out of campus
            hostel room pairing.
          </p>
        </div>

        <div className="relative mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3 lg:gap-7">
          {/* Desktop horizontal connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-16 right-16 top-12 hidden h-0.5 bg-gradient-to-r from-purple-200 via-purple-400 to-purple-200 md:block"
          />

          {/* Mobile vertical connector line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-9 top-10 w-0.5 bg-gradient-to-b from-purple-300 via-purple-400 to-purple-200 md:hidden"
          />

          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-purple-200/80 bg-white p-5 shadow-xs transition-all duration-300 hover:border-purple-300 hover:shadow-md hover:shadow-purple-950/5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-700 text-white shadow-sm shadow-purple-700/25 ring-4 ring-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-purple-50 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-purple-800">
                    STEP {item.step}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-bold text-slate-950 sm:text-xl">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center sm:mt-10">
          <Link
            href="/get-started"
            className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-6 py-3 text-sm font-semibold text-purple-900 shadow-xs transition-all hover:border-purple-300 hover:bg-purple-50 active:bg-purple-100/60 sm:w-auto"
          >
            <span>Preview Profile Setup</span>
            <ArrowRight className="h-4 w-4 text-purple-700 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
