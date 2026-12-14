"use client";

import { useState } from "react";
import Link from "next/link";
import {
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
  Save,
  Send,
  Sparkles,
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
      "Confirm your structured lifestyle profile, accommodation requests, and optional notes.",
    badge: "Final Review",
    icon: ClipboardList,
  },
] as const;

export function PreferencesView() {
  const {
    profile,
    questionnaire,
    questionnaireStatus,
    updateQuestionnaire,
    saveQuestionnaireDraft,
    submitQuestionnaire,
  } = usePortal();

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [showPayloadPreview, setShowPayloadPreview] = useState(false);

  const progress = countQuestionnaireProgress(questionnaire);
  const currentMeta = FORM_STEPS[currentStep];
  const StepIcon = currentMeta.icon;

  const updateDaily = (
    patch: Partial<PreferenceQuestionnaireState["dailyLifestyle"]>
  ) => {
    setStatusFeedback(null);
    updateQuestionnaire({
      ...questionnaire,
      dailyLifestyle: { ...questionnaire.dailyLifestyle, ...patch },
    });
  };

  const updateStudy = (
    patch: Partial<PreferenceQuestionnaireState["studyHabits"]>
  ) => {
    setStatusFeedback(null);
    updateQuestionnaire({
      ...questionnaire,
      studyHabits: { ...questionnaire.studyHabits, ...patch },
    });
  };

  const updateRoom = (
    patch: Partial<PreferenceQuestionnaireState["roomEnvironment"]>
  ) => {
    setStatusFeedback(null);
    updateQuestionnaire({
      ...questionnaire,
      roomEnvironment: { ...questionnaire.roomEnvironment, ...patch },
    });
  };

  const updateSocial = (
    patch: Partial<PreferenceQuestionnaireState["socialPreferences"]>
  ) => {
    setStatusFeedback(null);
    updateQuestionnaire({
      ...questionnaire,
      socialPreferences: { ...questionnaire.socialPreferences, ...patch },
    });
  };

  const updateAccommodation = (
    patch: Partial<PreferenceQuestionnaireState["accommodation"]>
  ) => {
    setStatusFeedback(null);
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

  const handleSaveDraft = () => {
    saveQuestionnaireDraft(questionnaire);
    setStatusFeedback(
      "Draft saved in current portal session. (Supabase database sync will be connected in a future phase.)"
    );
  };

  const handleSubmitPreferences = () => {
    submitQuestionnaire(questionnaire);
    setStatusFeedback(
      "Preferences submitted for this session preview. Structured lifestyle answers are separated from accommodation requests and human-review notes."
    );
  };

  const payloadPreview = buildSupabasePreferencePayload(
    profile.studentId,
    questionnaireStatus === "submitted" ? "submitted" : "draft",
    questionnaire
  );

  return (
    <PortalShell
      title="Hostel Lifestyle & Accommodation Preferences"
      subtitle="Complete optional lifestyle and room preference sections to build a Supabase-ready roommate & housing profile."
      actions={
        <Link
          href="/find-roommates"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
        >
          <span>Find Roommates</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Completion Progress + Section Stepper */}
        <section
          aria-label="Form Progress"
          className="rounded-2xl border border-purple-200/75 bg-white p-4 shadow-xs sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-800">
                  Form Completion
                </span>
                {questionnaireStatus === "draft" && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                    Draft Saved
                  </span>
                )}
                {questionnaireStatus === "submitted" && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                    Submitted (Preview)
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {progress.answered} of {progress.total} structured preferences
                answered · Step {currentStep + 1} of {FORM_STEPS.length} (all
                questions optional)
              </p>
            </div>

            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-900">
              {progress.percentage}% Complete
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-purple-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>

          {/* Clickable Step Navigation Tabs */}
          <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
            {FORM_STEPS.map((step) => {
              const Icon = step.icon;
              const isCurrent = currentStep === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setCurrentStep(step.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    isCurrent
                      ? "border-purple-700 bg-purple-700 text-white shadow-xs"
                      : "border-purple-100 bg-[#faf8ff] text-slate-700 hover:border-purple-200 hover:bg-purple-50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>
                    {step.id < 6 ? `${step.id + 1}. ` : ""}
                    {step.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Status Toast / Feedback Banner */}
        {statusFeedback && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-purple-300 bg-purple-50 px-4 py-3.5 text-xs font-medium text-purple-950"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
            <p>{statusFeedback}</p>
          </div>
        )}

        {/* Active Section Form Card */}
        <section className="rounded-2xl border border-purple-200/75 bg-white p-5 shadow-xs sm:p-7">
          {/* Section Header */}
          <div className="flex flex-col justify-between gap-3 border-b border-purple-100 pb-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <StepIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  {currentMeta.title}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {currentMeta.description}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center self-start rounded-full px-3 py-1 text-[11px] font-semibold ${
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
          <div className="mt-6 space-y-6">
            {/* SECTION 1: DAILY LIFESTYLE */}
            {currentStep === 0 && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    onChange={(val) => updateDaily({ sleepingTime: val })}
                  />
                </div>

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
              </>
            )}

            {/* SECTION 2: STUDY HABITS */}
            {currentStep === 1 && (
              <>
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
              </>
            )}

            {/* SECTION 4: SOCIAL PREFERENCES */}
            {currentStep === 3 && (
              <>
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
              </>
            )}

            {/* SECTION 5: HOSTEL ACCOMMODATION PREFERENCES */}
            {currentStep === 4 && (
              <>
                <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
                  <div>
                    <p className="font-bold">
                      Separate from Roommate Compatibility
                    </p>
                    <p className="mt-0.5">
                      These selections specify your physical hostel building,
                      room configuration, and campus facilities for housing
                      allocation—not roommate personality matching.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 p-4 text-xs leading-relaxed text-amber-950">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-bold">
                      Human Review Only · Optional Free Text
                    </p>
                    <p className="mt-0.5">
                      This description is stored separately from structured ML
                      compatibility data so housing coordinators can review
                      special requests without treating unverified text as ML
                      scoring inputs.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-purple-200/80 bg-[#faf8ff] p-5">
                  <label
                    htmlFor="additional-description"
                    className="block font-display text-base font-bold text-slate-950"
                  >
                    Anything else we should know?
                  </label>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    Tell us about any additional preferences, special requests,
                    room requirements or facilities that would make your hostel
                    experience more comfortable.
                  </p>

                  <textarea
                    id="additional-description"
                    rows={6}
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    value={questionnaire.additionalDescription}
                    onChange={(e) => {
                      setStatusFeedback(null);
                      updateQuestionnaire({
                        ...questionnaire,
                        additionalDescription: e.target.value,
                      });
                    }}
                    placeholder="Example: I prefer a roommate who maintains cleanliness, respects personal space and follows a regular sleep schedule. I would also prefer a room near the study area..."
                    className="mt-3 w-full rounded-xl border border-purple-200 bg-white p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-600/15"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      Optional · Mention anything not covered in previous
                      sections
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        questionnaire.additionalDescription.length >= 900
                          ? "text-purple-800"
                          : "text-slate-600"
                      }`}
                    >
                      {questionnaire.additionalDescription.length} /{" "}
                      {MAX_DESCRIPTION_LENGTH} characters
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* STEP 7: REVIEW SUMMARY BEFORE SUBMISSION */}
            {currentStep === 6 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {/* Structured ML Preferences Summary */}
                  <SummaryCard
                    title="Structured Lifestyle Preferences (ML Compatibility)"
                    badge="Sections 1–4"
                    onEdit={() => setCurrentStep(0)}
                    items={[
                      {
                        label: "Wake / Sleep",
                        value: `${
                          questionnaire.dailyLifestyle.wakeUpTime || "Not set"
                        } – ${
                          questionnaire.dailyLifestyle.sleepingTime || "Not set"
                        }`,
                      },
                      {
                        label: "Chronotype & Routine",
                        value: [
                          questionnaire.dailyLifestyle.chronotype,
                          questionnaire.dailyLifestyle.dailyRoutine,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                      },
                      {
                        label: "Morning Alarm",
                        value:
                          questionnaire.dailyLifestyle.morningAlarmUsage ||
                          "Not specified",
                      },
                      {
                        label: "Study Schedule & Noise",
                        value: [
                          questionnaire.studyHabits.preferredStudyTime,
                          questionnaire.studyHabits.studyEnvironment,
                          questionnaire.studyHabits.studyLocation,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                      },
                      {
                        label: "Headphones & Style",
                        value: [
                          questionnaire.studyHabits.headphoneUsage,
                          questionnaire.studyHabits.studyCollaboration,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                      },
                      {
                        label: "Room Vibe & Cleanliness",
                        value: [
                          questionnaire.roomEnvironment.roomVibe,
                          questionnaire.roomEnvironment.cleanlinessHabits,
                          questionnaire.roomEnvironment.roomOrganization,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                      },
                      {
                        label: "Lights, Cooling & Sharing",
                        value: [
                          questionnaire.roomEnvironment.sleepingLight,
                          questionnaire.roomEnvironment.coolingPreference,
                          questionnaire.roomEnvironment.sharingCommonItems,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                      },
                      {
                        label: "Social & Conflict Style",
                        value: [
                          questionnaire.socialPreferences.personalityPreference,
                          questionnaire.socialPreferences.socialInteraction,
                          questionnaire.socialPreferences.personalSpace,
                          questionnaire.socialPreferences.conflictResolution,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Not specified",
                      },
                    ]}
                  />

                  {/* Accommodation & Notes Summary */}
                  <div className="space-y-4">
                    <SummaryCard
                      title="Hostel Accommodation Preferences (Allocation)"
                      badge="Section 5"
                      onEdit={() => setCurrentStep(4)}
                      items={[
                        {
                          label: "Preferred Hall / Block",
                          value:
                            questionnaire.accommodation.preferredHostelBlock ||
                            "Not specified",
                        },
                        {
                          label: "Room & Floor",
                          value: [
                            questionnaire.accommodation.roomType,
                            questionnaire.accommodation.preferredFloor,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Not specified",
                        },
                        {
                          label: "Bathroom & Climate",
                          value: [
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
                            questionnaire.accommodation
                              .campusLocationPreferences.length > 0
                              ? questionnaire.accommodation.campusLocationPreferences.join(
                                  ", "
                                )
                              : "None selected",
                        },
                      ]}
                    />

                    <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-950">
                          Additional Notes (Human Review Only)
                        </span>
                        <button
                          type="button"
                          onClick={() => setCurrentStep(5)}
                          className="text-xs font-semibold text-purple-700 hover:text-purple-900"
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
                <div className="rounded-2xl border border-purple-200 bg-[#faf8ff] p-4">
                  <button
                    type="button"
                    onClick={() => setShowPayloadPreview((v) => !v)}
                    className="flex w-full items-center justify-between text-xs font-semibold text-purple-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-purple-700" />
                      <span>
                        Supabase & ML Data Separation Preview (JSON)
                      </span>
                    </span>
                    <span>{showPayloadPreview ? "Hide" : "Inspect"}</span>
                  </button>

                  {showPayloadPreview && (
                    <pre className="mt-3 max-h-72 overflow-auto rounded-xl bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-purple-100">
                      {JSON.stringify(payloadPreview, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step Footer Navigation & Draft / Submit Actions */}
          <div className="mt-8 flex flex-col justify-between gap-3 border-t border-purple-100 pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              {currentStep < FORM_STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentStep((s) =>
                      Math.min(FORM_STEPS.length - 1, s + 1)
                    )
                  }
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
                >
                  <span>
                    {currentStep === 5 ? "Review Summary" : "Next"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-purple-300 bg-purple-50 px-4 py-2 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-100"
              >
                <Save className="h-3.5 w-3.5 text-purple-700" />
                <span>Save as Draft</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitPreferences}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-700 to-purple-800 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:from-purple-800 hover:to-violet-900"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Preferences</span>
              </button>
            </div>
          </div>
        </section>

        {/* Bottom Data Architecture Note */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-purple-200/75 bg-white p-4 text-xs text-slate-600 shadow-xs">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <p>
            <span className="font-semibold text-slate-900">
              Data Separation Note:
            </span>{" "}
            Structured responses from Sections 1–4 are formatted for future ML
            compatibility scoring, Section 5 handles hostel room allocation, and
            Section 6 is reserved for human housing review. No live database
            storage or ML inference runs in this preview.
          </p>
        </div>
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
    <div className="rounded-2xl border border-purple-200/80 bg-[#faf8ff] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
            {badge}
          </span>
          <h3 className="font-display text-sm font-bold text-slate-950">
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-xs font-semibold text-purple-800 hover:bg-purple-50"
        >
          Edit
        </button>
      </div>

      <dl className="mt-3.5 space-y-2 text-xs">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col justify-between gap-1 rounded-xl border border-purple-100 bg-white px-3 py-2 sm:flex-row sm:items-center"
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
