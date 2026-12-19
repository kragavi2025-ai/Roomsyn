"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Home,
  Info,
  RotateCcw,
  Save,
  Send,
  Users,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";
import {
  CAMPUS_LOCATION_OPTIONS,
  FLOOR_OPTIONS,
  HOSTEL_BLOCK_OPTIONS,
  MAX_DESCRIPTION_LENGTH,
  ROOM_FACILITY_OPTIONS,
  countQuestionnaireProgress,
  getSectionCompletionCounts,
  validatePreferenceQuestionnaire,
  type PreferenceQuestionnaireState,
} from "@/components/portal/preferenceSchema";
import {
  CheckboxGroup,
  RadioOptionGroup,
  SelectField,
  TimeField,
} from "@/components/portal/PreferenceFormFields";

type SectionId =
  | "daily-lifestyle"
  | "study-habits"
  | "room-environment"
  | "social-preferences"
  | "accommodation"
  | "additional-requirements";

const FORM_SECTIONS = [
  {
    index: 0,
    id: "daily-lifestyle" as SectionId,
    shortLabel: "Daily Lifestyle",
    title: "Section 1: Daily Lifestyle",
    description:
      "Sleep schedule, wake-up routine, and morning alarm habits used for roommate compatibility.",
    badge: "ML Compatibility Signal",
    badgeVariant: "ml" as const,
    icon: Clock,
  },
  {
    index: 1,
    id: "study-habits" as SectionId,
    shortLabel: "Study Habits",
    title: "Section 2: Study Habits",
    description:
      "Preferred study hours, sound tolerance, headphone habits, and workspace style.",
    badge: "ML Compatibility Signal",
    badgeVariant: "ml" as const,
    icon: BookOpen,
  },
  {
    index: 2,
    id: "room-environment" as SectionId,
    shortLabel: "Room Environment",
    title: "Section 3: Room Environment",
    description:
      "Cleanliness expectations, lighting, climate comfort, and shared-item boundaries.",
    badge: "ML Compatibility Signal",
    badgeVariant: "ml" as const,
    icon: Home,
  },
  {
    index: 3,
    id: "social-preferences" as SectionId,
    shortLabel: "Social Preferences",
    title: "Section 4: Social Preferences",
    description:
      "Personality alignment, personal space boundaries, visitors, and communication style.",
    badge: "ML Compatibility Signal",
    badgeVariant: "ml" as const,
    icon: Users,
  },
  {
    index: 4,
    id: "accommodation" as SectionId,
    shortLabel: "Accommodation",
    title: "Section 5: Hostel Accommodation Preferences",
    description:
      "Room type, block, floor, bathroom, and facility requests for hostel allocation (separate from roommate compatibility).",
    badge: "Housing Allocation Only",
    badgeVariant: "allocation" as const,
    icon: Building2,
  },
  {
    index: 5,
    id: "additional-requirements" as SectionId,
    shortLabel: "Additional Notes",
    title: "Section 6: Additional Requirements & Description",
    description: "Optional notes or special requests for the hostel team.",
    badge: "Optional",
    badgeVariant: "notes" as const,
    icon: FileText,
  },
] as const;

export function PreferencesView() {
  const {
    isAuthenticated,
    isSaving,
    lastSyncMessage,
    questionnaire,
    questionnaireStatus,
    updateQuestionnaire,
    saveQuestionnaireDraft,
    submitQuestionnaire,
    resetQuestionnaire,
  } = usePortal();

  const [activeSection, setActiveSection] =
    useState<SectionId>("daily-lifestyle");
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [isEditingSubmitted, setIsEditingSubmitted] = useState(false);

  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    "daily-lifestyle": null,
    "study-habits": null,
    "room-environment": null,
    "social-preferences": null,
    accommodation: null,
    "additional-requirements": null,
  });
  const alertBannerRef = useRef<HTMLDivElement | null>(null);

  const progress = countQuestionnaireProgress(questionnaire);
  const sectionCounts = getSectionCompletionCounts(questionnaire);
  const liveValidation = validatePreferenceQuestionnaire(questionnaire);
  const isSubmitted =
    isAuthenticated &&
    questionnaireStatus === "submitted" &&
    !isEditingSubmitted;

  useEffect(() => {
    if (isSubmitted || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const targetId = visible[0].target.id as SectionId;
          if (targetId) {
            setActiveSection(targetId);
          }
        }
      },
      {
        rootMargin: "-160px 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    FORM_SECTIONS.forEach((sec) => {
      const node = sectionRefs.current[sec.id];
      if (node) {
        observer.observe(node);
      }
    });

    return () => observer.disconnect();
  }, [isSubmitted]);

  const scrollToSection = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    const target = sectionRefs.current[sectionId];
    target?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const updateDaily = (
    patch: Partial<PreferenceQuestionnaireState["dailyLifestyle"]>
  ) => {
    setStatusFeedback(null);
    setValidationErrors([]);
    updateQuestionnaire({
      ...questionnaire,
      dailyLifestyle: { ...questionnaire.dailyLifestyle, ...patch },
    });
  };

  const updateStudy = (
    patch: Partial<PreferenceQuestionnaireState["studyHabits"]>
  ) => {
    setStatusFeedback(null);
    setValidationErrors([]);
    updateQuestionnaire({
      ...questionnaire,
      studyHabits: { ...questionnaire.studyHabits, ...patch },
    });
  };

  const updateRoom = (
    patch: Partial<PreferenceQuestionnaireState["roomEnvironment"]>
  ) => {
    setStatusFeedback(null);
    setValidationErrors([]);
    updateQuestionnaire({
      ...questionnaire,
      roomEnvironment: { ...questionnaire.roomEnvironment, ...patch },
    });
  };

  const updateSocial = (
    patch: Partial<PreferenceQuestionnaireState["socialPreferences"]>
  ) => {
    setStatusFeedback(null);
    setValidationErrors([]);
    updateQuestionnaire({
      ...questionnaire,
      socialPreferences: { ...questionnaire.socialPreferences, ...patch },
    });
  };

  const updateAccommodation = (
    patch: Partial<PreferenceQuestionnaireState["accommodation"]>
  ) => {
    setStatusFeedback(null);
    setValidationErrors([]);
    updateQuestionnaire({
      ...questionnaire,
      accommodation: { ...questionnaire.accommodation, ...patch },
    });
  };

  const toggleFacility = (facility: string) => {
    const exists =
      questionnaire.accommodation.preferredFacilities.includes(facility);
    updateAccommodation({
      preferredFacilities: exists
        ? questionnaire.accommodation.preferredFacilities.filter(
            (f) => f !== facility
          )
        : [...questionnaire.accommodation.preferredFacilities, facility],
    });
  };

  const toggleCampusLocation = (location: string) => {
    const exists =
      questionnaire.accommodation.campusLocationPreferences.includes(location);
    updateAccommodation({
      campusLocationPreferences: exists
        ? questionnaire.accommodation.campusLocationPreferences.filter(
            (l) => l !== location
          )
        : [...questionnaire.accommodation.campusLocationPreferences, location],
    });
  };

  const handleSaveDraft = async () => {
    setValidationErrors([]);
    const res = await saveQuestionnaireDraft(questionnaire);
    setStatusFeedback(res.message);
    setReviewModalOpen(false);
  };

  const handleReset = () => {
    resetQuestionnaire();
    setValidationErrors([]);
    setStatusFeedback("Form cleared to blank selections.");
  };

  const handleSubmitPreferences = async () => {
    const check = validatePreferenceQuestionnaire(questionnaire);
    if (!check.isValid) {
      setValidationErrors(check.errors);
      setStatusFeedback(null);
      setReviewModalOpen(false);
      if (check.fieldErrors.sleepingTime) {
        scrollToSection("daily-lifestyle");
      } else if (check.fieldErrors.additionalDescription) {
        scrollToSection("additional-requirements");
      } else {
        alertBannerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
      return;
    }

    setValidationErrors([]);
    const res = await submitQuestionnaire(questionnaire);
    setStatusFeedback(res.message);
    setReviewModalOpen(false);
    if (res.ok) {
      setIsEditingSubmitted(false);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remainingChars =
    MAX_DESCRIPTION_LENGTH - questionnaire.additionalDescription.length;

  return (
    <PortalShell
      title="Hostel Lifestyle & Accommodation Preferences"
      subtitle="Complete optional lifestyle and accommodation sections to build your Supabase-ready profile."
      actions={
        isSubmitted ? undefined : (
          <>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50"
            >
              <RotateCcw className="h-3.5 w-3.5 text-purple-700" />
              <span>Reset</span>
            </button>
            <Link
              href="/find-roommates"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
            >
              <span>Find Roommates</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        )
      }
    >
      {isSubmitted ? (
        <div className="flex min-h-[55vh] items-center justify-center py-6">
          <section
            aria-label="Preferences Submission Complete"
            className="w-full max-w-lg rounded-2xl border border-purple-200/80 bg-white p-8 text-center shadow-sm"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h2 className="mt-4 font-display text-xl font-bold text-slate-950">
              Form submitted successfully
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Your roommate preferences have been saved.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                href="/"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-purple-800 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:from-purple-800 hover:to-violet-900"
              >
                <span>Back to Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={() => {
                  setIsEditingSubmitted(true);
                  setStatusFeedback(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-800 transition-colors hover:bg-purple-50"
              >
                View / Edit Responses
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-4">
        {/* Sticky Quick-Jump Navigation Bar + Overall Progress */}
        <section
          aria-label="Form Progress and Section Navigation"
          className="sticky top-14 z-20 rounded-xl border border-purple-200/85 bg-white/95 p-3.5 shadow-sm backdrop-blur-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-800">
                All 6 Sections
              </span>
              <span className="text-xs text-slate-500">
                {progress.answered}/{progress.total} answered (optional)
              </span>
              {isAuthenticated && questionnaireStatus === "draft" && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-200">
                  Saved Draft
                </span>
              )}
              {isAuthenticated && questionnaireStatus === "submitted" && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  Submitted
                </span>
              )}
              {!isAuthenticated && (
                <Link
                  href="/login"
                  className="text-[11px] font-semibold text-purple-700 underline underline-offset-2 hover:text-purple-900"
                >
                  Sign in to save to Supabase
                </Link>
              )}
            </div>

            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-900">
              {progress.percentage}%
            </span>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>

          <nav
            aria-label="Jump to preference section"
            className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5"
          >
            {FORM_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isCurrent = activeSection === sec.id;
              const count = sectionCounts[sec.index];
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                    isCurrent
                      ? "border-purple-700 bg-purple-700 text-white shadow-xs"
                      : "border-purple-100 bg-[#faf8ff] text-slate-700 hover:border-purple-200 hover:bg-purple-50"
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" />
                  <span>
                    {sec.index + 1}. {sec.shortLabel}
                  </span>
                  {count && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                        isCurrent
                          ? "bg-white/20 text-white"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {count.answered}/{count.total}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </section>

        {/* Validation Error Alert */}
        {validationErrors.length > 0 && (
          <div
            ref={alertBannerRef}
            role="alert"
            className="flex scroll-mt-44 items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <p className="font-bold">
                Please fix the following before submitting:
              </p>
              <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                {validationErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Status Feedback Banner */}
        {(lastSyncMessage || statusFeedback) && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-purple-300 bg-purple-50 px-3.5 py-2.5 text-xs font-medium text-purple-950"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-purple-700" />
              <p>{lastSyncMessage || statusFeedback}</p>
            </div>
            {!isAuthenticated && (
              <Link
                href="/login"
                className="font-semibold text-purple-800 underline underline-offset-2 hover:text-purple-950"
              >
                Sign In
              </Link>
            )}
          </div>
        )}

        {/* SECTION 1: DAILY LIFESTYLE */}
        <section
          id="daily-lifestyle"
          ref={(el) => {
            sectionRefs.current["daily-lifestyle"] = el;
          }}
          className="scroll-mt-48 rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <SectionHeader section={FORM_SECTIONS[0]} count={sectionCounts[0]} />
          <div className="mt-4 divide-y divide-purple-100/80">
            <div className="pb-4">
              <TimeField
                questionNumber={1}
                id="wake-up-time"
                label="Usual wake-up time"
                hint="Typical weekday morning wake time"
                value={questionnaire.dailyLifestyle.wakeUpTime}
                onChange={(val) => updateDaily({ wakeUpTime: val })}
              />
            </div>

            <div className="py-4">
              <TimeField
                questionNumber={2}
                id="sleeping-time"
                label="Usual sleeping time"
                hint="Typical bedtime on class days"
                value={questionnaire.dailyLifestyle.sleepingTime}
                error={liveValidation.fieldErrors.sleepingTime}
                onChange={(val) => updateDaily({ sleepingTime: val })}
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={3}
                name="chronotype"
                label="Early bird or night owl"
                options={["Early bird", "Night owl", "Flexible"]}
                value={questionnaire.dailyLifestyle.chronotype}
                onChange={(val) =>
                  updateDaily({
                    chronotype:
                      val as PreferenceQuestionnaireState["dailyLifestyle"]["chronotype"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={4}
                name="daily-routine"
                label="Daily routine preference"
                options={[
                  "Strictly structured",
                  "Balanced routine",
                  "Flexible / spontaneous",
                ]}
                value={questionnaire.dailyLifestyle.dailyRoutine}
                onChange={(val) =>
                  updateDaily({
                    dailyRoutine:
                      val as PreferenceQuestionnaireState["dailyLifestyle"]["dailyRoutine"],
                  })
                }
              />
            </div>

            <div className="pt-4">
              <SelectField
                questionNumber={5}
                id="morning-alarm-usage"
                label="Morning alarm usage"
                value={questionnaire.dailyLifestyle.morningAlarmUsage}
                options={[
                  "Single gentle alarm",
                  "Multiple snoozes",
                  "Vibration / silent alarm",
                  "No alarm needed",
                ]}
                onChange={(val) =>
                  updateDaily({
                    morningAlarmUsage:
                      val as PreferenceQuestionnaireState["dailyLifestyle"]["morningAlarmUsage"],
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: STUDY HABITS */}
        <section
          id="study-habits"
          ref={(el) => {
            sectionRefs.current["study-habits"] = el;
          }}
          className="scroll-mt-48 rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <SectionHeader section={FORM_SECTIONS[1]} count={sectionCounts[1]} />
          <div className="mt-4 divide-y divide-purple-100/80">
            <div className="pb-4">
              <RadioOptionGroup
                questionNumber={6}
                name="preferred-study-time"
                label="Preferred study time"
                options={["Morning", "Afternoon", "Evening", "Late Night"]}
                value={questionnaire.studyHabits.preferredStudyTime}
                onChange={(val) =>
                  updateStudy({
                    preferredStudyTime:
                      val as PreferenceQuestionnaireState["studyHabits"]["preferredStudyTime"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={7}
                name="study-environment"
                label="Study environment"
                options={["Complete silence", "Low noise", "Music allowed"]}
                value={questionnaire.studyHabits.studyEnvironment}
                onChange={(val) =>
                  updateStudy({
                    studyEnvironment:
                      val as PreferenceQuestionnaireState["studyHabits"]["studyEnvironment"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={8}
                name="study-location"
                label="Study location"
                options={["Room", "Library", "Both"]}
                value={questionnaire.studyHabits.studyLocation}
                onChange={(val) =>
                  updateStudy({
                    studyLocation:
                      val as PreferenceQuestionnaireState["studyHabits"]["studyLocation"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <SelectField
                questionNumber={9}
                id="headphone-usage"
                label="Headphone usage"
                value={questionnaire.studyHabits.headphoneUsage}
                options={[
                  "Always uses headphones",
                  "Usually uses headphones",
                  "Prefers speakers when alone",
                ]}
                onChange={(val) =>
                  updateStudy({
                    headphoneUsage:
                      val as PreferenceQuestionnaireState["studyHabits"]["headphoneUsage"],
                  })
                }
              />
            </div>

            <div className="pt-4">
              <RadioOptionGroup
                questionNumber={10}
                name="study-collaboration"
                label="Study alone or with others"
                options={["Study alone", "Study with others", "Mix of both"]}
                value={questionnaire.studyHabits.studyCollaboration}
                onChange={(val) =>
                  updateStudy({
                    studyCollaboration:
                      val as PreferenceQuestionnaireState["studyHabits"]["studyCollaboration"],
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 3: ROOM ENVIRONMENT */}
        <section
          id="room-environment"
          ref={(el) => {
            sectionRefs.current["room-environment"] = el;
          }}
          className="scroll-mt-48 rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <SectionHeader section={FORM_SECTIONS[2]} count={sectionCounts[2]} />
          <div className="mt-4 divide-y divide-purple-100/80">
            <div className="pb-4">
              <RadioOptionGroup
                questionNumber={11}
                name="room-vibe"
                label="Quiet or lively room preference"
                options={["Quiet room", "Balanced", "Lively room"]}
                value={questionnaire.roomEnvironment.roomVibe}
                onChange={(val) =>
                  updateRoom({
                    roomVibe:
                      val as PreferenceQuestionnaireState["roomEnvironment"]["roomVibe"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={12}
                name="cleanliness-habits"
                label="Cleanliness habits"
                options={["Very Neat", "Organized", "Relaxed"]}
                value={questionnaire.roomEnvironment.cleanlinessHabits}
                onChange={(val) =>
                  updateRoom({
                    cleanlinessHabits:
                      val as PreferenceQuestionnaireState["roomEnvironment"]["cleanlinessHabits"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <SelectField
                questionNumber={13}
                id="room-organization"
                label="Room organization preference"
                value={questionnaire.roomEnvironment.roomOrganization}
                options={[
                  "Everything in its place",
                  "Tidy shared areas",
                  "Minimalist / casual",
                ]}
                onChange={(val) =>
                  updateRoom({
                    roomOrganization:
                      val as PreferenceQuestionnaireState["roomEnvironment"]["roomOrganization"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={14}
                name="sleeping-light"
                label="Sleeping light preference"
                options={["Lights off", "Dim light", "No preference"]}
                value={questionnaire.roomEnvironment.sleepingLight}
                onChange={(val) =>
                  updateRoom({
                    sleepingLight:
                      val as PreferenceQuestionnaireState["roomEnvironment"]["sleepingLight"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={15}
                name="cooling-preference"
                label="AC or fan preference"
                options={[
                  "AC preferred",
                  "Ceiling fan preferred",
                  "Moderate / both",
                ]}
                value={questionnaire.roomEnvironment.coolingPreference}
                onChange={(val) =>
                  updateRoom({
                    coolingPreference:
                      val as PreferenceQuestionnaireState["roomEnvironment"]["coolingPreference"],
                  })
                }
              />
            </div>

            <div className="pt-4">
              <SelectField
                questionNumber={16}
                id="sharing-common-items"
                label="Sharing common items preference"
                value={questionnaire.roomEnvironment.sharingCommonItems}
                options={[
                  "Happy to share essentials",
                  "Ask before borrowing",
                  "Prefer keeping items separate",
                ]}
                onChange={(val) =>
                  updateRoom({
                    sharingCommonItems:
                      val as PreferenceQuestionnaireState["roomEnvironment"]["sharingCommonItems"],
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 4: SOCIAL PREFERENCES */}
        <section
          id="social-preferences"
          ref={(el) => {
            sectionRefs.current["social-preferences"] = el;
          }}
          className="scroll-mt-48 rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <SectionHeader section={FORM_SECTIONS[3]} count={sectionCounts[3]} />
          <div className="mt-4 divide-y divide-purple-100/80">
            <div className="pb-4">
              <RadioOptionGroup
                questionNumber={17}
                name="personality-preference"
                label="Personality preference"
                options={[
                  "Introvert",
                  "Extrovert",
                  "Ambivert",
                  "No preference",
                ]}
                value={questionnaire.socialPreferences.personalityPreference}
                onChange={(val) =>
                  updateSocial({
                    personalityPreference:
                      val as PreferenceQuestionnaireState["socialPreferences"]["personalityPreference"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={18}
                name="social-interaction"
                label="Social interaction preference"
                options={[
                  "Quiet & Independent",
                  "Moderately Social",
                  "Social & Outgoing",
                ]}
                value={questionnaire.socialPreferences.socialInteraction}
                onChange={(val) =>
                  updateSocial({
                    socialInteraction:
                      val as PreferenceQuestionnaireState["socialPreferences"]["socialInteraction"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <RadioOptionGroup
                questionNumber={19}
                name="personal-space"
                label="Personal space preference"
                options={[
                  "High personal space",
                  "Moderate boundaries",
                  "Open & communal",
                ]}
                value={questionnaire.socialPreferences.personalSpace}
                onChange={(val) =>
                  updateSocial({
                    personalSpace:
                      val as PreferenceQuestionnaireState["socialPreferences"]["personalSpace"],
                  })
                }
              />
            </div>

            <div className="py-4">
              <SelectField
                questionNumber={20}
                id="visitor-comfort"
                label="Comfort with visitors, subject to hostel rules"
                value={questionnaire.socialPreferences.visitorComfort}
                options={[
                  "Prefer no room visitors",
                  "Occasional daytime visitors (within hostel rules)",
                  "Visitors welcome (within hostel rules)",
                ]}
                onChange={(val) =>
                  updateSocial({
                    visitorComfort:
                      val as PreferenceQuestionnaireState["socialPreferences"]["visitorComfort"],
                  })
                }
              />
            </div>

            <div className="pt-4">
              <SelectField
                questionNumber={21}
                id="conflict-resolution"
                label="Preferred conflict-resolution approach"
                value={questionnaire.socialPreferences.conflictResolution}
                options={[
                  "Direct & calm conversation",
                  "Written / polite check-in",
                  "Mediated with residence advisor if needed",
                ]}
                onChange={(val) =>
                  updateSocial({
                    conflictResolution:
                      val as PreferenceQuestionnaireState["socialPreferences"]["conflictResolution"],
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* SECTION 5: HOSTEL ACCOMMODATION PREFERENCES */}
        <section
          id="accommodation"
          ref={(el) => {
            sectionRefs.current.accommodation = el;
          }}
          className="scroll-mt-48 rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <SectionHeader section={FORM_SECTIONS[4]} count={sectionCounts[4]} />
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-950">
              <Info className="h-4 w-4 shrink-0 text-indigo-700" />
              <p>
                <span className="font-bold">
                  Separate from Roommate Compatibility:
                </span>{" "}
                Specifies physical hall, room type, and facilities for housing
                allocation.
              </p>
            </div>

            <div className="divide-y divide-purple-100/80">
              <div className="pb-4">
                <SelectField
                  questionNumber={22}
                  id="preferred-hostel-block"
                  label="Preferred hostel or hostel block"
                  value={questionnaire.accommodation.preferredHostelBlock}
                  options={HOSTEL_BLOCK_OPTIONS}
                  onChange={(val) =>
                    updateAccommodation({ preferredHostelBlock: val })
                  }
                />
              </div>

              <div className="py-4">
                <RadioOptionGroup
                  questionNumber={23}
                  name="room-type"
                  label="Room type"
                  options={["Single", "Double", "Triple", "Shared"]}
                  value={questionnaire.accommodation.roomType}
                  onChange={(val) =>
                    updateAccommodation({
                      roomType:
                        val as PreferenceQuestionnaireState["accommodation"]["roomType"],
                    })
                  }
                />
              </div>

              <div className="py-4">
                <SelectField
                  questionNumber={24}
                  id="preferred-floor"
                  label="Preferred floor"
                  value={questionnaire.accommodation.preferredFloor}
                  options={FLOOR_OPTIONS}
                  onChange={(val) =>
                    updateAccommodation({ preferredFloor: val })
                  }
                />
              </div>

              <div className="py-4">
                <RadioOptionGroup
                  questionNumber={25}
                  name="bathroom-preference"
                  label="Bathroom preference"
                  options={["Attached", "Common", "No preference"]}
                  value={questionnaire.accommodation.bathroomPreference}
                  onChange={(val) =>
                    updateAccommodation({
                      bathroomPreference:
                        val as PreferenceQuestionnaireState["accommodation"]["bathroomPreference"],
                    })
                  }
                />
              </div>

              <div className="py-4">
                <RadioOptionGroup
                  questionNumber={26}
                  name="ac-preference"
                  label="AC or Non-AC"
                  options={["AC", "Non-AC", "No preference"]}
                  value={questionnaire.accommodation.acPreference}
                  onChange={(val) =>
                    updateAccommodation({
                      acPreference:
                        val as PreferenceQuestionnaireState["accommodation"]["acPreference"],
                    })
                  }
                />
              </div>

              <div className="py-4">
                <CheckboxGroup
                  questionNumber={27}
                  label="Preferred room facilities"
                  options={ROOM_FACILITY_OPTIONS}
                  selectedValues={
                    questionnaire.accommodation.preferredFacilities
                  }
                  onToggle={toggleFacility}
                  onClear={() =>
                    updateAccommodation({ preferredFacilities: [] })
                  }
                />
              </div>

              <div className="pt-4">
                <CheckboxGroup
                  questionNumber={28}
                  label="Other campus location preferences"
                  options={CAMPUS_LOCATION_OPTIONS}
                  selectedValues={
                    questionnaire.accommodation.campusLocationPreferences
                  }
                  onToggle={toggleCampusLocation}
                  onClear={() =>
                    updateAccommodation({ campusLocationPreferences: [] })
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: ADDITIONAL REQUIREMENTS AND DESCRIPTION */}
        <section
          id="additional-requirements"
          ref={(el) => {
            sectionRefs.current["additional-requirements"] = el;
          }}
          className="scroll-mt-48 rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <SectionHeader section={FORM_SECTIONS[5]} count={sectionCounts[5]} />
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-purple-200/80 bg-[#faf8ff] p-4">
              <label
                htmlFor="additional-description"
                className="block font-display text-sm font-bold text-slate-950"
              >
                Anything else we should know?
              </label>
              <p className="mt-0.5 text-xs leading-snug text-slate-600">
                Tell us about any additional preferences, special requests, room
                requirements or facilities that would make your hostel
                experience more comfortable.
              </p>

              <textarea
                id="additional-description"
                rows={5}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={questionnaire.additionalDescription}
                onChange={(e) => {
                  setStatusFeedback(null);
                  setValidationErrors([]);
                  updateQuestionnaire({
                    ...questionnaire,
                    additionalDescription: e.target.value.slice(
                      0,
                      MAX_DESCRIPTION_LENGTH
                    ),
                  });
                }}
                placeholder="Example: I prefer a roommate who maintains cleanliness, respects personal space and follows a regular sleep schedule. I would also prefer a room near the study area..."
                className="mt-2.5 w-full rounded-lg border border-purple-200 bg-white p-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-600/15 sm:text-sm"
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">Optional</span>
                <span
                  aria-live="polite"
                  className={`font-mono font-semibold ${
                    remainingChars <= 100
                      ? "text-purple-800"
                      : "text-slate-600"
                  }`}
                >
                  {questionnaire.additionalDescription.length} /{" "}
                  {MAX_DESCRIPTION_LENGTH} characters ({remainingChars}{" "}
                  remaining)
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-3 z-20 rounded-xl border border-purple-200/90 bg-white/95 p-3 shadow-md backdrop-blur-md sm:px-4">
          <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-purple-900">
                {progress.answered}/{progress.total} answered ({progress.percentage}
                %)
              </span>
              <span className="hidden text-slate-400 sm:inline">·</span>
              <span className="hidden sm:inline">
                {isAuthenticated
                  ? "Saves directly to your Supabase profile"
                  : "Sign in to persist your preferences"}
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-purple-800 transition-colors hover:bg-purple-50 sm:w-auto"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                <span>Review Before Submit</span>
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveDraft()}
                className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Save className="h-3.5 w-3.5 text-purple-700" />
                <span>{isSaving ? "Saving..." : "Save as Draft"}</span>
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSubmitPreferences()}
                className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-purple-800 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:from-purple-800 hover:to-violet-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {isSaving ? "Submitting..." : "Submit Preferences"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Review Before Submit Modal */}
      {reviewModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          onClick={() => setReviewModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-purple-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-purple-100 px-5 py-3.5">
              <div>
                <h2
                  id="review-modal-title"
                  className="font-display text-base font-bold text-slate-950"
                >
                  Review Preferences Summary
                </h2>
                <p className="text-xs text-slate-600">
                  {progress.answered}/{progress.total} questions answered (
                  {progress.percentage}%). Edit any section or submit directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close review summary"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-purple-200 text-slate-600 hover:bg-purple-50 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5">
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <SummaryCard
                  title="Section 1: Daily Lifestyle"
                  badge="ML Compatibility"
                  onEdit={() => {
                    setReviewModalOpen(false);
                    scrollToSection("daily-lifestyle");
                  }}
                  items={[
                    {
                      label: "Wake-up / Sleeping Time",
                      value: `${
                        questionnaire.dailyLifestyle.wakeUpTime || "Not set"
                      } – ${
                        questionnaire.dailyLifestyle.sleepingTime || "Not set"
                      }`,
                    },
                    {
                      label: "Chronotype",
                      value:
                        questionnaire.dailyLifestyle.chronotype ||
                        "Not specified",
                    },
                    {
                      label: "Daily Routine",
                      value:
                        questionnaire.dailyLifestyle.dailyRoutine ||
                        "Not specified",
                    },
                    {
                      label: "Morning Alarm",
                      value:
                        questionnaire.dailyLifestyle.morningAlarmUsage ||
                        "Not specified",
                    },
                  ]}
                />

                <SummaryCard
                  title="Section 2: Study Habits"
                  badge="ML Compatibility"
                  onEdit={() => {
                    setReviewModalOpen(false);
                    scrollToSection("study-habits");
                  }}
                  items={[
                    {
                      label: "Preferred Study Time",
                      value:
                        questionnaire.studyHabits.preferredStudyTime ||
                        "Not specified",
                    },
                    {
                      label: "Study Environment",
                      value:
                        questionnaire.studyHabits.studyEnvironment ||
                        "Not specified",
                    },
                    {
                      label: "Study Location",
                      value:
                        questionnaire.studyHabits.studyLocation ||
                        "Not specified",
                    },
                    {
                      label: "Headphones & Collaboration",
                      value:
                        [
                          questionnaire.studyHabits.headphoneUsage,
                          questionnaire.studyHabits.studyCollaboration,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                    },
                  ]}
                />

                <SummaryCard
                  title="Section 3: Room Environment"
                  badge="ML Compatibility"
                  onEdit={() => {
                    setReviewModalOpen(false);
                    scrollToSection("room-environment");
                  }}
                  items={[
                    {
                      label: "Room Vibe",
                      value:
                        questionnaire.roomEnvironment.roomVibe ||
                        "Not specified",
                    },
                    {
                      label: "Cleanliness & Organization",
                      value:
                        [
                          questionnaire.roomEnvironment.cleanlinessHabits,
                          questionnaire.roomEnvironment.roomOrganization,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                    },
                    {
                      label: "Sleeping Light & Cooling",
                      value:
                        [
                          questionnaire.roomEnvironment.sleepingLight,
                          questionnaire.roomEnvironment.coolingPreference,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                    },
                    {
                      label: "Sharing Common Items",
                      value:
                        questionnaire.roomEnvironment.sharingCommonItems ||
                        "Not specified",
                    },
                  ]}
                />

                <SummaryCard
                  title="Section 4: Social Preferences"
                  badge="ML Compatibility"
                  onEdit={() => {
                    setReviewModalOpen(false);
                    scrollToSection("social-preferences");
                  }}
                  items={[
                    {
                      label: "Personality Preference",
                      value:
                        questionnaire.socialPreferences.personalityPreference ||
                        "Not specified",
                    },
                    {
                      label: "Social Interaction",
                      value:
                        questionnaire.socialPreferences.socialInteraction ||
                        "Not specified",
                    },
                    {
                      label: "Personal Space",
                      value:
                        questionnaire.socialPreferences.personalSpace ||
                        "Not specified",
                    },
                    {
                      label: "Visitors & Conflict Resolution",
                      value:
                        [
                          questionnaire.socialPreferences.visitorComfort,
                          questionnaire.socialPreferences.conflictResolution,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                    },
                  ]}
                />

                <SummaryCard
                  title="Section 5: Hostel Accommodation"
                  badge="Allocation Only"
                  onEdit={() => {
                    setReviewModalOpen(false);
                    scrollToSection("accommodation");
                  }}
                  items={[
                    {
                      label: "Preferred Hall / Block",
                      value:
                        questionnaire.accommodation.preferredHostelBlock ||
                        "Not specified",
                    },
                    {
                      label: "Room Type & Floor",
                      value:
                        [
                          questionnaire.accommodation.roomType,
                          questionnaire.accommodation.preferredFloor,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                    },
                    {
                      label: "Bathroom & Climate",
                      value:
                        [
                          questionnaire.accommodation.bathroomPreference,
                          questionnaire.accommodation.acPreference,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                    },
                    {
                      label: "Room Facilities",
                      value:
                        questionnaire.accommodation.preferredFacilities.length >
                        0
                          ? questionnaire.accommodation.preferredFacilities.join(
                              ", "
                            )
                          : "None selected",
                    },
                    {
                      label: "Campus Proximity",
                      value:
                        questionnaire.accommodation.campusLocationPreferences
                          .length > 0
                          ? questionnaire.accommodation.campusLocationPreferences.join(
                              ", "
                            )
                          : "None selected",
                    },
                  ]}
                />

                <div className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          Optional
                        </span>
                        <h3 className="font-display text-xs font-bold text-slate-950">
                          Section 6: Additional Requirements
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewModalOpen(false);
                          scrollToSection("additional-requirements");
                        }}
                        className="cursor-pointer rounded-lg border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-purple-800 hover:bg-purple-50"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                      {questionnaire.additionalDescription.trim() ||
                        "No additional free-text notes provided."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-end gap-2 border-t border-purple-100 bg-[#faf8ff] px-5 py-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-lg border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50"
              >
                Back to Form
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveDraft()}
                className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-purple-900 hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5 text-purple-700" />
                <span>{isSaving ? "Saving..." : "Save as Draft"}</span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSubmitPreferences()}
                className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-purple-800 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:from-purple-800 hover:to-violet-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {isSaving ? "Submitting..." : "Submit Preferences"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

function SectionHeader({
  section,
  count,
}: {
  section: (typeof FORM_SECTIONS)[number];
  count?: { answered: number; total: number };
}) {
  const Icon = section.icon;
  const badgeClasses =
    section.badgeVariant === "allocation"
      ? "border border-indigo-200 bg-indigo-50 text-indigo-900"
      : section.badgeVariant === "notes"
        ? "border border-amber-200 bg-amber-50 text-amber-900"
        : "border border-purple-200 bg-purple-50 text-purple-900";

  return (
    <div className="flex flex-col justify-between gap-2 border-b border-purple-100 pb-3 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
            {section.title}
          </h2>
          <p className="text-xs leading-snug text-slate-600">
            {section.description}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-center">
        {count && (
          <span className="rounded-full bg-purple-100/80 px-2 py-0.5 text-[11px] font-bold text-purple-900">
            {count.answered}/{count.total}
          </span>
        )}
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeClasses}`}
        >
          {section.badge}
        </span>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  badge,
  onEdit,
  items,
}: {
  title: string;
  badge: string;
  onEdit: () => void;
  items: { label: string; value: string }[];
}) {
  return (
    <div className="rounded-xl border border-purple-200/80 bg-[#faf8ff] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
            {badge}
          </span>
          <h3 className="font-display text-xs font-bold text-slate-950">
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="cursor-pointer rounded-lg border border-purple-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-purple-800 hover:bg-purple-50"
        >
          Edit
        </button>
      </div>

      <dl className="mt-2.5 space-y-1.5 text-xs">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col justify-between gap-0.5 rounded-lg border border-purple-100 bg-white px-2.5 py-1.5 sm:flex-row sm:items-center"
          >
            <dt className="font-medium text-slate-500">{item.label}</dt>
            <dd className="font-semibold text-slate-900 sm:text-right">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
