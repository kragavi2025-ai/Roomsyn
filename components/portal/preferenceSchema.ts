export interface DailyLifestylePreferences {
  wakeUpTime: string;
  sleepingTime: string;
  chronotype: "Early bird" | "Night owl" | "Flexible" | "";
  dailyRoutine:
    | "Strictly structured"
    | "Balanced routine"
    | "Flexible / spontaneous"
    | "";
  morningAlarmUsage:
    | "Single gentle alarm"
    | "Multiple snoozes"
    | "Vibration / silent alarm"
    | "No alarm needed"
    | "";
}

export interface StudyHabitPreferences {
  preferredStudyTime: "Morning" | "Afternoon" | "Evening" | "Late Night" | "";
  studyEnvironment: "Complete silence" | "Low noise" | "Music allowed" | "";
  studyLocation: "Room" | "Library" | "Both" | "";
  headphoneUsage:
    | "Always uses headphones"
    | "Usually uses headphones"
    | "Prefers speakers when alone"
    | "";
  studyCollaboration: "Study alone" | "Study with others" | "Mix of both" | "";
}

export interface RoomEnvironmentPreferences {
  roomVibe: "Quiet room" | "Balanced" | "Lively room" | "";
  cleanlinessHabits: "Very Neat" | "Organized" | "Relaxed" | "";
  roomOrganization:
    | "Everything in its place"
    | "Tidy shared areas"
    | "Minimalist / casual"
    | "";
  sleepingLight: "Lights off" | "Dim light" | "No preference" | "";
  coolingPreference:
    | "AC preferred"
    | "Ceiling fan preferred"
    | "Moderate / both"
    | "";
  sharingCommonItems:
    | "Happy to share essentials"
    | "Ask before borrowing"
    | "Prefer keeping items separate"
    | "";
}

export interface SocialPreferences {
  personalityPreference:
    | "Introvert"
    | "Extrovert"
    | "Ambivert"
    | "No preference"
    | "";
  socialInteraction:
    | "Quiet & Independent"
    | "Moderately Social"
    | "Social & Outgoing"
    | "";
  personalSpace:
    | "High personal space"
    | "Moderate boundaries"
    | "Open & communal"
    | "";
  visitorComfort:
    | "Prefer no room visitors"
    | "Occasional daytime visitors (within hostel rules)"
    | "Visitors welcome (within hostel rules)"
    | "";
  conflictResolution:
    | "Direct & calm conversation"
    | "Written / polite check-in"
    | "Mediated with residence advisor if needed"
    | "";
}

export interface HostelAccommodationPreferences {
  preferredHostelBlock: string;
  roomType: "Single" | "Double" | "Triple" | "Shared" | "";
  preferredFloor: string;
  bathroomPreference: "Attached" | "Common" | "No preference" | "";
  acPreference: "AC" | "Non-AC" | "No preference" | "";
  preferredFacilities: string[];
  campusLocationPreferences: string[];
}

export interface PreferenceQuestionnaireState {
  dailyLifestyle: DailyLifestylePreferences;
  studyHabits: StudyHabitPreferences;
  roomEnvironment: RoomEnvironmentPreferences;
  socialPreferences: SocialPreferences;
  accommodation: HostelAccommodationPreferences;
  additionalDescription: string;
}

/**
 * Supabase-ready payload separating:
 * 1) structured_lifestyle_ml (for ML compatibility model)
 * 2) accommodation_preferences (for hostel room allocation)
 * 3) human_review_notes (unstructured notes for housing staff review only)
 */
export interface SupabasePreferenceRecordPayload {
  student_id: string;
  submission_status: "draft" | "submitted";
  structured_lifestyle_ml: {
    daily_lifestyle: DailyLifestylePreferences;
    study_habits: StudyHabitPreferences;
    room_environment: RoomEnvironmentPreferences;
    social_preferences: SocialPreferences;
  };
  accommodation_preferences: HostelAccommodationPreferences;
  human_review_notes: {
    additional_description: string | null;
    ml_verified: false;
  };
}

export const INITIAL_QUESTIONNAIRE_STATE: PreferenceQuestionnaireState = {
  dailyLifestyle: {
    wakeUpTime: "06:45",
    sleepingTime: "22:45",
    chronotype: "Early bird",
    dailyRoutine: "Balanced routine",
    morningAlarmUsage: "Single gentle alarm",
  },
  studyHabits: {
    preferredStudyTime: "Evening",
    studyEnvironment: "Complete silence",
    studyLocation: "Both",
    headphoneUsage: "Always uses headphones",
    studyCollaboration: "Study alone",
  },
  roomEnvironment: {
    roomVibe: "Quiet room",
    cleanlinessHabits: "Very Neat",
    roomOrganization: "Tidy shared areas",
    sleepingLight: "Lights off",
    coolingPreference: "AC preferred",
    sharingCommonItems: "Ask before borrowing",
  },
  socialPreferences: {
    personalityPreference: "No preference",
    socialInteraction: "Moderately Social",
    personalSpace: "Moderate boundaries",
    visitorComfort: "Occasional daytime visitors (within hostel rules)",
    conflictResolution: "Direct & calm conversation",
  },
  accommodation: {
    preferredHostelBlock: "Lavender Crest Hall (Block B)",
    roomType: "Double",
    preferredFloor: "1st–2nd Floor",
    bathroomPreference: "Attached",
    acPreference: "AC",
    preferredFacilities: ["Study Desk & Lamp", "High-Speed Campus Wi-Fi"],
    campusLocationPreferences: ["Near Central Library"],
  },
  additionalDescription: "",
};

export const HOSTEL_BLOCK_OPTIONS = [
  "Lavender Crest Hall (Block B)",
  "Violet Courtyard (Block A)",
  "Orchid North Wing (Block C)",
  "No preference",
] as const;

export const FLOOR_OPTIONS = [
  "Ground Floor",
  "1st–2nd Floor",
  "3rd–4th Floor",
  "Upper Floors (5+)",
  "No preference",
] as const;

export const ROOM_FACILITY_OPTIONS = [
  "Study Desk & Lamp",
  "High-Speed Campus Wi-Fi",
  "Individual Wardrobe Lock",
  "Extra Bookshelf Storage",
  "Balcony / Natural Light",
  "Near Common Study Lounge",
] as const;

export const CAMPUS_LOCATION_OPTIONS = [
  "Near Academic Block",
  "Near Central Library",
  "Near Dining Hall",
  "Quiet Courtyard Facing",
  "Near Sports Complex",
] as const;

export const MAX_DESCRIPTION_LENGTH = 1000;

export function countQuestionnaireProgress(
  state: PreferenceQuestionnaireState
): { answered: number; total: number; percentage: number } {
  const scalarValues: string[] = [
    state.dailyLifestyle.wakeUpTime,
    state.dailyLifestyle.sleepingTime,
    state.dailyLifestyle.chronotype,
    state.dailyLifestyle.dailyRoutine,
    state.dailyLifestyle.morningAlarmUsage,
    state.studyHabits.preferredStudyTime,
    state.studyHabits.studyEnvironment,
    state.studyHabits.studyLocation,
    state.studyHabits.headphoneUsage,
    state.studyHabits.studyCollaboration,
    state.roomEnvironment.roomVibe,
    state.roomEnvironment.cleanlinessHabits,
    state.roomEnvironment.roomOrganization,
    state.roomEnvironment.sleepingLight,
    state.roomEnvironment.coolingPreference,
    state.roomEnvironment.sharingCommonItems,
    state.socialPreferences.personalityPreference,
    state.socialPreferences.socialInteraction,
    state.socialPreferences.personalSpace,
    state.socialPreferences.visitorComfort,
    state.socialPreferences.conflictResolution,
    state.accommodation.preferredHostelBlock,
    state.accommodation.roomType,
    state.accommodation.preferredFloor,
    state.accommodation.bathroomPreference,
    state.accommodation.acPreference,
  ];

  const arrayValuesAnswered =
    (state.accommodation.preferredFacilities.length > 0 ? 1 : 0) +
    (state.accommodation.campusLocationPreferences.length > 0 ? 1 : 0);

  const total = scalarValues.length + 2;
  const answered =
    scalarValues.filter((val) => val.trim().length > 0).length +
    arrayValuesAnswered;

  return {
    answered,
    total,
    percentage: Math.round((answered / total) * 100),
  };
}

export interface PreferenceValidationResult {
  isValid: boolean;
  errors: string[];
  fieldErrors: {
    sleepingTime?: string;
    additionalDescription?: string;
    general?: string;
  };
}

export function validatePreferenceQuestionnaire(
  state: PreferenceQuestionnaireState
): PreferenceValidationResult {
  const errors: string[] = [];
  const fieldErrors: PreferenceValidationResult["fieldErrors"] = {};

  const { wakeUpTime, sleepingTime } = state.dailyLifestyle;
  if (wakeUpTime && sleepingTime && wakeUpTime === sleepingTime) {
    const msg = "Sleeping time cannot be the same as wake-up time.";
    errors.push(msg);
    fieldErrors.sleepingTime = msg;
  }

  if (state.additionalDescription.length > MAX_DESCRIPTION_LENGTH) {
    const msg = `Additional description must not exceed ${MAX_DESCRIPTION_LENGTH} characters.`;
    errors.push(msg);
    fieldErrors.additionalDescription = msg;
  }

  const progress = countQuestionnaireProgress(state);
  if (progress.answered === 0) {
    const msg =
      "Please answer at least one lifestyle or accommodation preference before submitting.";
    errors.push(msg);
    fieldErrors.general = msg;
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors,
  };
}

export function getSectionCompletionCounts(
  state: PreferenceQuestionnaireState
): Record<number, { answered: number; total: number }> {
  return {
    0: {
      answered: [
        state.dailyLifestyle.wakeUpTime,
        state.dailyLifestyle.sleepingTime,
        state.dailyLifestyle.chronotype,
        state.dailyLifestyle.dailyRoutine,
        state.dailyLifestyle.morningAlarmUsage,
      ].filter((v) => v.trim().length > 0).length,
      total: 5,
    },
    1: {
      answered: [
        state.studyHabits.preferredStudyTime,
        state.studyHabits.studyEnvironment,
        state.studyHabits.studyLocation,
        state.studyHabits.headphoneUsage,
        state.studyHabits.studyCollaboration,
      ].filter((v) => v.trim().length > 0).length,
      total: 5,
    },
    2: {
      answered: [
        state.roomEnvironment.roomVibe,
        state.roomEnvironment.cleanlinessHabits,
        state.roomEnvironment.roomOrganization,
        state.roomEnvironment.sleepingLight,
        state.roomEnvironment.coolingPreference,
        state.roomEnvironment.sharingCommonItems,
      ].filter((v) => v.trim().length > 0).length,
      total: 6,
    },
    3: {
      answered: [
        state.socialPreferences.personalityPreference,
        state.socialPreferences.socialInteraction,
        state.socialPreferences.personalSpace,
        state.socialPreferences.visitorComfort,
        state.socialPreferences.conflictResolution,
      ].filter((v) => v.trim().length > 0).length,
      total: 5,
    },
    4: {
      answered:
        [
          state.accommodation.preferredHostelBlock,
          state.accommodation.roomType,
          state.accommodation.preferredFloor,
          state.accommodation.bathroomPreference,
          state.accommodation.acPreference,
        ].filter((v) => v.trim().length > 0).length +
        (state.accommodation.preferredFacilities.length > 0 ? 1 : 0) +
        (state.accommodation.campusLocationPreferences.length > 0 ? 1 : 0),
      total: 7,
    },
    5: {
      answered: state.additionalDescription.trim().length > 0 ? 1 : 0,
      total: 1,
    },
  };
}

export function buildSupabasePreferencePayload(
  studentId: string,
  status: "draft" | "submitted",
  state: PreferenceQuestionnaireState
): SupabasePreferenceRecordPayload {
  const trimmedNotes = state.additionalDescription.trim();
  return {
    student_id: studentId,
    submission_status: status,
    structured_lifestyle_ml: {
      daily_lifestyle: state.dailyLifestyle,
      study_habits: state.studyHabits,
      room_environment: state.roomEnvironment,
      social_preferences: state.socialPreferences,
    },
    accommodation_preferences: state.accommodation,
    human_review_notes: {
      additional_description: trimmedNotes.length > 0 ? trimmedNotes : null,
      ml_verified: false,
    },
  };
}
