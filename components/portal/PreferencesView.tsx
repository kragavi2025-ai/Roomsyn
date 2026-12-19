"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Code2,
  FileText,
  Home,
  Info,
  RotateCcw,
  Save,
  Send,
  Users,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";
import {
  CAMPUS_LOCATION_OPTIONS,
  FLOOR_OPTIONS,
  HOSTEL_BLOCK_OPTIONS,
  MAX_DESCRIPTION_LENGTH,
  ROOM_FACILITY_OPTIONS,
  buildSupabasePreferencePayload,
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

const FORM_STEPS = [
  {
    id: 0,
    shortLabel: "Daily Lifestyle",
    title: "Section 1: Daily Lifestyle",
    description:
      "Sleep schedule, wake-up routine, and morning alarm habits used for roommate compatibility.",
    badge: "ML Compatibility Signal",
    icon: Clock,
  },
  {
    id: 1,
    shortLabel: "Study Habits",
    title: "Section 2: Study Habits",
    description:
      "Preferred study hours, sound tolerance, headphone habits, and workspace style.",
    badge: "ML Compatibility Signal",
    icon: BookOpen,
  },
  {
    id: 2,
    shortLabel: "Room Environment",
    title: "Section 3: Room Environment",
    description:
      "Cleanliness expectations, lighting, climate comfort, and shared-item boundaries.",
    badge: "ML Compatibility Signal",
    icon: Home,
  },
  {
    id: 3,
    shortLabel: "Social Preferences",
    title: "Section 4: Social Preferences",
    description:
      "Personality alignment, personal space boundaries, visitors, and communication style.",
    badge: "ML Compatibility Signal",
    icon: Users,
  },
  {
    id: 4,
    shortLabel: "Accommodation",
    title: "Section 5: Hostel Accommodation Preferences",
    description:
      "Room type, block, floor, bathroom, and facility requests for hostel allocation (separate from roommate compatibility).",
    badge: "Housing Allocation Only",
    icon: Building2,
  },
  {
    id: 5,
    shortLabel: "Additional Notes",
    title: "Section 6: Additional Requirements & Description",
    description:
      "Optional free-text notes for human housing review—never forced or treated as verified ML data.",
    badge: "Optional · Human Review",
    icon: FileText,
  },
  {
    id: 6,
    shortLabel: "Review & Submit",
    title: "Review & Submit Preferences",
    description:
      "Review all six sections before submitting your structured lifestyle profile, accommodation requests, and optional notes.",
    badge: "Final Review",
    icon: ClipboardList,
  },
] as const;

export function PreferencesView() {
  const {
    profile,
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

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showPayloadPreview, setShowPayloadPreview] = useState(false);

  const formCardRef = useRef<HTMLDivElement | null>(null);

  const progress = countQuestionnaireProgress(questionnaire);
  const sectionCounts = getSectionCompletionCounts(questionnaire);
  const liveValidation = validatePreferenceQuestionnaire(questionnaire);
  const currentMeta = FORM_STEPS[currentStep];
  const StepIcon = currentMeta.icon;

  const goToStep = (stepIndex: number) => {
    setCurrentStep(stepIndex);
    setValidationErrors([]);
    formCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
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
    await saveQuestionnaireDraft(questionnaire);
    setStatusFeedback(
      isAuthenticated
        ? "Saved to Supabase database"
        : "Preview mode: Sign in to save permanently to Supabase"
    );
  };

  const handleReset = () => {
    resetQuestionnaire();
    setValidationErrors([]);
    setStatusFeedback(
      "Temporary draft cleared and restored to sample defaults."
    );
  };

  const handleSubmitPreferences = async () => {
    const check = validatePreferenceQuestionnaire(questionnaire);
    if (!check.isValid) {
      setValidationErrors(check.errors);
      setStatusFeedback(null);
      if (check.fieldErrors.sleepingTime) {
        setCurrentStep(0);
      } else if (check.fieldErrors.additionalDescription) {
        setCurrentStep(5);
      }
      return;
    }

    setValidationErrors([]);
    await submitQuestionnaire(questionnaire);
    setStatusFeedback(
      isAuthenticated
        ? "Submitted to Supabase database"
        : "Preview mode: Sign in to save permanently to Supabase"
    );
  };

  const payloadPreview = buildSupabasePreferencePayload(
    profile.studentId,
    questionnaireStatus === "submitted" ? "submitted" : "draft",
    questionnaire
  );

  const remainingChars =
    MAX_DESCRIPTION_LENGTH - questionnaire.additionalDescription.length;

  return (
    <PortalShell
      title="Hostel Lifestyle & Accommodation Preferences"
      subtitle="Complete optional lifestyle and accommodation sections to build your Supabase-ready profile."
      actions={
        <>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-purple-50"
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
      }
    >
      <div ref={formCardRef} className="space-y-3.5 scroll-mt-16">
        {/* Slim Combined Progress + Stepper Header Card */}
        <section
          aria-label="Form Progress"
          className="rounded-xl border border-purple-200/75 bg-white p-3.5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-800">
                Step {currentStep + 1}/{FORM_STEPS.length}
              </span>
              <span className="text-xs text-slate-500">
                {progress.answered}/{progress.total} answered (optional)
              </span>
              {questionnaireStatus === "draft" && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-200">
                  {isAuthenticated ? "Saved Draft" : "Temporary Draft"}
                </span>
              )}
              {questionnaireStatus === "submitted" && (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                  {isAuthenticated ? "Submitted" : "Submitted (Preview)"}
                </span>
              )}
              {!isAuthenticated && (
                <Link
                  href="/login"
                  className="text-[11px] font-semibold text-purple-700 underline underline-offset-2 hover:text-purple-900"
                >
                  Preview mode · Sign in to save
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

          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
            {FORM_STEPS.map((step) => {
              const Icon = step.icon;
              const isCurrent = currentStep === step.id;
              const count = sectionCounts[step.id];
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToStep(step.id)}
                  className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                    isCurrent
                      ? "border-purple-700 bg-purple-700 text-white shadow-xs"
                      : "border-purple-100 bg-[#faf8ff] text-slate-700 hover:border-purple-200 hover:bg-purple-50"
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" />
                  <span>
                    {step.id < 6 ? `${step.id + 1}. ` : ""}
                    {step.shortLabel}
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
          </div>
        </section>

        {/* Validation Error Alert */}
        {validationErrors.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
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

        {/* Active Section Form Card */}
        <section className="rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5">
          {/* Compact Section Header */}
          <div className="flex flex-col justify-between gap-2 border-b border-purple-100 pb-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <StepIcon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                  {currentMeta.title}
                </h2>
                <p className="text-xs leading-snug text-slate-600">
                  {currentMeta.description}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center self-start rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:self-center ${
                currentStep === 4
                  ? "border border-indigo-200 bg-indigo-50 text-indigo-900"
                  : currentStep === 5
                  ? "border border-amber-200 bg-amber-50 text-amber-900"
                  : "border border-purple-200 bg-purple-50 text-purple-900"
              }`}
            >
              {currentMeta.badge}
            </span>
          </div>

          {/* Step Body */}
          <div className="mt-4 space-y-4">
            {/* SECTION 1: DAILY LIFESTYLE */}
            {currentStep === 0 && (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <TimeField
                    id="wake-up-time"
                    label="Usual wake-up time"
                    hint="Typical weekday morning wake time"
                    value={questionnaire.dailyLifestyle.wakeUpTime}
                    onChange={(val) => updateDaily({ wakeUpTime: val })}
                  />
                  <TimeField
                    id="sleeping-time"
                    label="Usual sleeping time"
                    hint="Typical bedtime on class days"
                    value={questionnaire.dailyLifestyle.sleepingTime}
                    error={liveValidation.fieldErrors.sleepingTime}
                    onChange={(val) => updateDaily({ sleepingTime: val })}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <SelectField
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

                <RadioOptionGroup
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
              </>
            )}

            {/* SECTION 2: STUDY HABITS */}
            {currentStep === 1 && (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <RadioOptionGroup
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <SelectField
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

                <RadioOptionGroup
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
              </>
            )}

            {/* SECTION 3: ROOM ENVIRONMENT */}
            {currentStep === 2 && (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <RadioOptionGroup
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <SelectField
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

                  <SelectField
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <RadioOptionGroup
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
              </>
            )}

            {/* SECTION 4: SOCIAL PREFERENCES */}
            {currentStep === 3 && (
              <>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <RadioOptionGroup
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

                <RadioOptionGroup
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <SelectField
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

                  <SelectField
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
              </>
            )}

            {/* SECTION 5: HOSTEL ACCOMMODATION PREFERENCES */}
            {currentStep === 4 && (
              <>
                <div className="flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-950">
                  <Info className="h-4 w-4 shrink-0 text-indigo-700" />
                  <p>
                    <span className="font-bold">
                      Separate from Roommate Compatibility:
                    </span>{" "}
                    Specifies physical hall, room type, and facilities for
                    housing allocation.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <SelectField
                    id="preferred-hostel-block"
                    label="Preferred hostel or hostel block"
                    value={questionnaire.accommodation.preferredHostelBlock}
                    options={HOSTEL_BLOCK_OPTIONS}
                    onChange={(val) =>
                      updateAccommodation({ preferredHostelBlock: val })
                    }
                  />

                  <SelectField
                    id="preferred-floor"
                    label="Preferred floor"
                    value={questionnaire.accommodation.preferredFloor}
                    options={FLOOR_OPTIONS}
                    onChange={(val) =>
                      updateAccommodation({ preferredFloor: val })
                    }
                  />
                </div>

                <RadioOptionGroup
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <RadioOptionGroup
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

                  <RadioOptionGroup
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

                <CheckboxGroup
                  label="Preferred room facilities"
                  options={ROOM_FACILITY_OPTIONS}
                  selectedValues={
                    questionnaire.accommodation.preferredFacilities
                  }
                  onToggle={toggleFacility}
                />

                <CheckboxGroup
                  label="Other campus location preferences"
                  options={CAMPUS_LOCATION_OPTIONS}
                  selectedValues={
                    questionnaire.accommodation.campusLocationPreferences
                  }
                  onToggle={toggleCampusLocation}
                />
              </>
            )}

            {/* SECTION 6: ADDITIONAL REQUIREMENTS AND DESCRIPTION */}
            {currentStep === 5 && (
              <>
                <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/75 px-3 py-2 text-xs text-amber-950">
                  <Info className="h-4 w-4 shrink-0 text-amber-700" />
                  <p>
                    <span className="font-bold">Human Review Only:</span> Stored
                    separately from structured ML compatibility data.
                  </p>
                </div>

                <div className="rounded-xl border border-purple-200/80 bg-[#faf8ff] p-4">
                  <label
                    htmlFor="additional-description"
                    className="block font-display text-sm font-bold text-slate-950"
                  >
                    Anything else we should know?
                  </label>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    Tell us about any additional preferences, special requests,
                    room requirements or facilities that would make your hostel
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
                    <span className="text-slate-500">
                      Optional · Not treated as verified ML data
                    </span>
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
              </>
            )}

            {/* STEP 7: REVIEW SUMMARY BEFORE SUBMISSION */}
            {currentStep === 6 && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <SummaryCard
                    title="Section 1: Daily Lifestyle"
                    badge="ML Compatibility"
                    onEdit={() => goToStep(0)}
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
                    onEdit={() => goToStep(1)}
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
                    onEdit={() => goToStep(2)}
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
                    onEdit={() => goToStep(3)}
                    items={[
                      {
                        label: "Personality Preference",
                        value:
                          questionnaire.socialPreferences
                            .personalityPreference || "Not specified",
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
                    onEdit={() => goToStep(4)}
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
                          questionnaire.accommodation.preferredFacilities
                            .length > 0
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
                            Human Review Only
                          </span>
                          <h3 className="font-display text-xs font-bold text-slate-950">
                            Section 6: Additional Requirements
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => goToStep(5)}
                          className="rounded-lg border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-purple-800 hover:bg-purple-50"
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

                {/* Collapsible Supabase-Ready Payload Inspector */}
                <div className="rounded-xl border border-purple-200 bg-[#faf8ff] p-3">
                  <button
                    type="button"
                    onClick={() => setShowPayloadPreview((v) => !v)}
                    className="flex w-full items-center justify-between text-xs font-semibold text-purple-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Code2 className="h-3.5 w-3.5 text-purple-700" />
                      <span>
                        Supabase &amp; ML Data Separation Preview (JSON)
                      </span>
                    </span>
                    <span>{showPayloadPreview ? "Hide" : "Inspect"}</span>
                  </button>

                  {showPayloadPreview && (
                    <pre className="mt-2.5 max-h-64 overflow-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-purple-100">
                      {JSON.stringify(payloadPreview, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step Footer Navigation & Draft / Submit Actions directly below fields */}
          <div className="mt-5 flex flex-col justify-between gap-2.5 border-t border-purple-100 pt-4 sm:flex-row sm:items-center">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <button
                type="button"
                disabled={currentStep === 0}
                onClick={() => goToStep(Math.max(0, currentStep - 1))}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              {currentStep < FORM_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    goToStep(Math.min(FORM_STEPS.length - 1, currentStep + 1))
                  }
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
                >
                  <span>
                    {currentStep === 5 ? "Review Summary" : "Next"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStep(0)}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
                >
                  <span>Start Over</span>
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSaveDraft()}
                className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Save className="h-3.5 w-3.5 text-purple-700" />
                <span>{isSaving ? "Saving..." : "Save as Draft"}</span>
              </button>

              {currentStep < FORM_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(FORM_STEPS.length - 1)}
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-purple-700 bg-white px-3.5 py-1.5 text-xs font-semibold text-purple-800 transition-colors hover:bg-purple-50 sm:w-auto"
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  <span>Review Before Submit</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSubmitPreferences()}
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-purple-800 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:from-purple-800 hover:to-violet-900 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {isSaving ? "Submitting..." : "Submit Preferences"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </PortalShell>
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
          className="rounded-lg border border-purple-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-purple-800 hover:bg-purple-50"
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
