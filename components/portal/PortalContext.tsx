"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  INITIAL_QUESTIONNAIRE_STATE,
  type PreferenceQuestionnaireState,
} from "@/components/portal/preferenceSchema";
import {
  allocateFourMemberRooms,
  computePairwiseCompatibility,
  toStructuredLifestyleML,
  type AllocatedRoom,
  type AllocationStudent,
  type StructuredLifestyleML,
} from "@/lib/matching/compatibilityEngine";

export interface StudentProfile {
  name: string;
  initials: string;
  studentId: string;
  email: string;
  academicYear: string;
  department: string;
  preferredHall: string;
  roomType: string;
  bio: string;
}

export interface LifestylePreferences {
  sleepSchedule: string;
  socialPreference: string;
  studyHabits: string;
  cleanliness: string;
  quietHours: string;
}

export interface RoommateCandidate {
  id: string;
  name: string;
  initials: string;
  academicYear: string;
  department: string;
  preferredHall: string;
  sleepSchedule: "Early Riser" | "Balanced" | "Night Owl";
  socialPreference:
    | "Quiet & Independent"
    | "Moderately Social"
    | "Social & Outgoing";
  studyHabits: "Silent Room Study" | "Headphones / Desk" | "Library Focused";
  cleanliness: "Very Neat" | "Organized" | "Relaxed";
  compatibilityScore: number;
  bio: string;
  tags: string[];
  isRealStudent?: boolean;
}

interface CandidateSeed extends Omit<RoommateCandidate, "compatibilityScore" | "tags"> {
  studentId: string;
  email?: string;
  roomType: string;
  acPreference?: string;
  mlData: StructuredLifestyleML;
}

export interface PublishedRoomMember {
  id: string;
  name: string;
  department: string;
  studentId: string;
  email?: string;
}

export interface PublishedRoomAllocation {
  roomNumber: string;
  hostelBlock: string;
  acType: string;
  roomType: string;
  averageCompatibility: number;
  matchedTraits: string[];
  members: PublishedRoomMember[];
}

export interface PortalRequest {
  id: string;
  candidateId: string;
  studentName: string;
  initials: string;
  academicYear: string;
  direction: "Incoming" | "Outgoing";
  type: "Roommate Pair" | "Group Invite";
  message: string;
  status: "Pending" | "Accepted" | "Declined" | "Withdrawn";
  submittedLabel: string;
}

export interface RoommateGroup {
  name: string;
  memberIds: string[];
  preferredHall: string;
}

export type PortalRole = "student" | "warden";

interface SupabaseProfileRow {
  id: string;
  student_id: string | null;
  full_name: string | null;
  email: string | null;
  academic_year: string | null;
  department: string | null;
  preferred_hall: string | null;
  room_type: string | null;
  bio: string | null;
  role?: string | null;
}

interface SupabasePreferenceRow {
  user_id: string;
  record_kind: "draft" | "submitted";
  structured_lifestyle_ml: StructuredLifestyleML | null;
  accommodation_preferences: Partial<
    PreferenceQuestionnaireState["accommodation"]
  > | null;
  human_review_notes: {
    additional_description?: string | null;
    ml_verified?: boolean;
  } | null;
}

interface PortalContextValue {
  userId: string | null;
  role: PortalRole;
  isAuthenticated: boolean;
  isSaving: boolean;
  lastSyncMessage: string | null;
  signOut: () => Promise<void>;
  profile: StudentProfile;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  preferences: LifestylePreferences;
  updatePreferences: (patch: Partial<LifestylePreferences>) => void;
  questionnaire: PreferenceQuestionnaireState;
  questionnaireStatus: "editing" | "draft" | "submitted";
  updateQuestionnaire: (next: PreferenceQuestionnaireState) => void;
  saveQuestionnaireDraft: (next: PreferenceQuestionnaireState) => Promise<void>;
  submitQuestionnaire: (next: PreferenceQuestionnaireState) => Promise<void>;
  resetQuestionnaire: () => void;
  candidates: RoommateCandidate[];
  allStudentsForAllocation: AllocationStudent[];
  runRoomAllocation: (hallFilter?: string) => AllocatedRoom[];
  allocatedRoom: PublishedRoomAllocation | null;
  favouriteIds: string[];
  toggleFavourite: (id: string) => void;
  requests: PortalRequest[];
  updateRequestStatus: (
    requestId: string,
    status: PortalRequest["status"]
  ) => void;
  sendPairRequest: (candidate: RoommateCandidate) => void;
  group: RoommateGroup | null;
  createGroup: (
    name: string,
    memberIds: string[],
    preferredHall: string
  ) => void;
  leaveGroup: () => void;
  applicationStatus: {
    term: string;
    stage: string;
    step: number;
    totalSteps: number;
    preferredHall: string;
    roomType: string;
    submitted: boolean;
  };
  submitApplicationPreview: () => void;
}

const INITIAL_PROFILE: StudentProfile = {
  name: "Ananya Nair",
  initials: "AN",
  studentId: "RS-2026-0418",
  email: "ananya.nair@university.edu",
  academicYear: "2nd Year (Sophomore)",
  department: "B.Tech Computer Science",
  preferredHall: "Lavender Crest Hall (Block B)",
  roomType: "Twin Sharing · AC",
  bio: "CS sophomore looking for a calm, considerate roommate with aligned weekday sleep and study routines.",
};

const INITIAL_PREFERENCES: LifestylePreferences = {
  sleepSchedule: "Early Riser",
  socialPreference: "Moderately Social",
  studyHabits: "Silent Room Study",
  cleanliness: "Very Neat",
  quietHours: "10:30 PM – 7:00 AM",
};

const SAMPLE_CANDIDATE_SEEDS: CandidateSeed[] = [
  {
    id: "cand-1",
    studentId: "RS-2026-0501",
    name: "Meera Deshmukh",
    initials: "MD",
    academicYear: "2nd Year",
    department: "B.Tech Information Tech",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Double",
    sleepSchedule: "Early Riser",
    socialPreference: "Moderately Social",
    studyHabits: "Silent Room Study",
    cleanliness: "Very Neat",
    bio: "Morning runner who keeps shared desks organized. Prefers quiet study after 8 PM and friendly weekend chats.",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:30",
        sleepingTime: "22:30",
        chronotype: "Early bird",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Evening",
        studyEnvironment: "Complete silence",
        studyLocation: "Both",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Lights off",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "No preference",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Occasional daytime visitors (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cand-2",
    studentId: "RS-2026-0502",
    name: "Riya Kulkarni",
    initials: "RK",
    academicYear: "2nd Year",
    department: "B.Sc Data Science",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Double",
    sleepSchedule: "Balanced",
    socialPreference: "Quiet & Independent",
    studyHabits: "Headphones / Desk",
    cleanliness: "Very Neat",
    bio: "Enjoys a peaceful room environment, always uses headphones for music or lectures, and values mutual boundaries.",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "07:15",
        sleepingTime: "23:15",
        chronotype: "Flexible",
        dailyRoutine: "Strictly structured",
        morningAlarmUsage: "Vibration / silent alarm",
      },
      study_habits: {
        preferredStudyTime: "Evening",
        studyEnvironment: "Low noise",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Everything in its place",
        sleepingLight: "Lights off",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Prefer keeping items separate",
      },
      social_preferences: {
        personalityPreference: "Introvert",
        socialInteraction: "Quiet & Independent",
        personalSpace: "High personal space",
        visitorComfort: "Prefer no room visitors",
        conflictResolution: "Written / polite check-in",
      },
    },
  },
  {
    id: "cand-3",
    studentId: "RS-2026-0503",
    name: "Kavya Subramanian",
    initials: "KS",
    academicYear: "1st Year",
    department: "B.Des Product Design",
    preferredHall: "Violet Courtyard (Block A)",
    roomType: "Double",
    sleepSchedule: "Early Riser",
    socialPreference: "Moderately Social",
    studyHabits: "Library Focused",
    cleanliness: "Organized",
    bio: "Spends most evenings in the design studio or central library. Keeps the room clean and sleeps before 11:30 PM.",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:50",
        sleepingTime: "23:00",
        chronotype: "Early bird",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Afternoon",
        studyEnvironment: "Complete silence",
        studyLocation: "Library",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Mix of both",
      },
      room_environment: {
        roomVibe: "Balanced",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Lights off",
        coolingPreference: "Moderate / both",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "Ambivert",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Occasional daytime visitors (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cand-4",
    studentId: "RS-2026-0504",
    name: "Diya Chatterjee",
    initials: "DC",
    academicYear: "3rd Year",
    department: "B.A. Economics",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Triple",
    sleepSchedule: "Balanced",
    socialPreference: "Social & Outgoing",
    studyHabits: "Library Focused",
    cleanliness: "Organized",
    bio: "Active in campus debate club, studies mostly at the library, and likes an inviting, tidy room.",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "07:45",
        sleepingTime: "23:45",
        chronotype: "Flexible",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Multiple snoozes",
      },
      study_habits: {
        preferredStudyTime: "Afternoon",
        studyEnvironment: "Low noise",
        studyLocation: "Library",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Study with others",
      },
      room_environment: {
        roomVibe: "Lively room",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Happy to share essentials",
      },
      social_preferences: {
        personalityPreference: "Extrovert",
        socialInteraction: "Social & Outgoing",
        personalSpace: "Open & communal",
        visitorComfort: "Visitors welcome (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cand-5",
    studentId: "RS-2026-0505",
    name: "Sana Mirza",
    initials: "SM",
    academicYear: "2nd Year",
    department: "B.Tech Electronics",
    preferredHall: "Orchid North Wing (Block C)",
    roomType: "Double",
    sleepSchedule: "Night Owl",
    socialPreference: "Quiet & Independent",
    studyHabits: "Headphones / Desk",
    cleanliness: "Very Neat",
    bio: "Late-night coder who works quietly with a dim desk lamp and headphones. Very particular about room cleanliness.",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "09:15",
        sleepingTime: "01:30",
        chronotype: "Night owl",
        dailyRoutine: "Flexible / spontaneous",
        morningAlarmUsage: "Multiple snoozes",
      },
      study_habits: {
        preferredStudyTime: "Late Night",
        studyEnvironment: "Low noise",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Everything in its place",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Prefer keeping items separate",
      },
      social_preferences: {
        personalityPreference: "Introvert",
        socialInteraction: "Quiet & Independent",
        personalSpace: "High personal space",
        visitorComfort: "Prefer no room visitors",
        conflictResolution: "Written / polite check-in",
      },
    },
  },
  {
    id: "cand-6",
    studentId: "RS-2026-0506",
    name: "Tanvi Joshi",
    initials: "TJ",
    academicYear: "1st Year",
    department: "B.Sc Biotechnology",
    preferredHall: "Violet Courtyard (Block A)",
    roomType: "Double",
    sleepSchedule: "Early Riser",
    socialPreference: "Social & Outgoing",
    studyHabits: "Silent Room Study",
    cleanliness: "Relaxed",
    bio: "Early morning lab classes, friendly personality, and easygoing about day-to-day shared living.",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:15",
        sleepingTime: "22:30",
        chronotype: "Early bird",
        dailyRoutine: "Flexible / spontaneous",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Morning",
        studyEnvironment: "Music allowed",
        studyLocation: "Both",
        headphoneUsage: "Prefers speakers when alone",
        studyCollaboration: "Mix of both",
      },
      room_environment: {
        roomVibe: "Lively room",
        cleanlinessHabits: "Relaxed",
        roomOrganization: "Minimalist / casual",
        sleepingLight: "No preference",
        coolingPreference: "Ceiling fan preferred",
        sharingCommonItems: "Happy to share essentials",
      },
      social_preferences: {
        personalityPreference: "Extrovert",
        socialInteraction: "Social & Outgoing",
        personalSpace: "Open & communal",
        visitorComfort: "Visitors welcome (within hostel rules)",
        conflictResolution: "Mediated with residence advisor if needed",
      },
    },
  },
];

// Additional realistic cohort students for multi-hall Warden room allocation
const ALLOCATION_EXTRA_COHORT: AllocationStudent[] = [
  {
    id: "cohort-7",
    studentId: "RS-2026-0607",
    name: "Neha Krishnan",
    department: "B.Tech Mechanical",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Double",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:40",
        sleepingTime: "22:45",
        chronotype: "Early bird",
        dailyRoutine: "Strictly structured",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Evening",
        studyEnvironment: "Complete silence",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Everything in its place",
        sleepingLight: "Lights off",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "Introvert",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Prefer no room visitors",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-8",
    studentId: "RS-2026-0608",
    name: "Ishita Bansal",
    department: "B.Tech Civil",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Triple",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "07:30",
        sleepingTime: "23:30",
        chronotype: "Flexible",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Afternoon",
        studyEnvironment: "Low noise",
        studyLocation: "Library",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Study with others",
      },
      room_environment: {
        roomVibe: "Balanced",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Happy to share essentials",
      },
      social_preferences: {
        personalityPreference: "Ambivert",
        socialInteraction: "Social & Outgoing",
        personalSpace: "Open & communal",
        visitorComfort: "Visitors welcome (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-9",
    studentId: "RS-2026-0609",
    name: "Pooja Verma",
    department: "B.Sc Physics",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Triple",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "07:15",
        sleepingTime: "23:15",
        chronotype: "Flexible",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Evening",
        studyEnvironment: "Low noise",
        studyLocation: "Both",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Mix of both",
      },
      room_environment: {
        roomVibe: "Balanced",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Lights off",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "Ambivert",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Occasional daytime visitors (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-10",
    studentId: "RS-2026-0610",
    name: "Aisha Siddiqui",
    department: "B.Arch Architecture",
    preferredHall: "Orchid North Wing (Block C)",
    roomType: "Double",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "09:00",
        sleepingTime: "01:15",
        chronotype: "Night owl",
        dailyRoutine: "Flexible / spontaneous",
        morningAlarmUsage: "Vibration / silent alarm",
      },
      study_habits: {
        preferredStudyTime: "Late Night",
        studyEnvironment: "Low noise",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Prefer keeping items separate",
      },
      social_preferences: {
        personalityPreference: "Introvert",
        socialInteraction: "Quiet & Independent",
        personalSpace: "High personal space",
        visitorComfort: "Prefer no room visitors",
        conflictResolution: "Written / polite check-in",
      },
    },
  },
  {
    id: "cohort-11",
    studentId: "RS-2026-0611",
    name: "Shruti Menon",
    department: "B.Sc Mathematics",
    preferredHall: "Violet Courtyard (Block A)",
    roomType: "Single",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:00",
        sleepingTime: "22:00",
        chronotype: "Early bird",
        dailyRoutine: "Strictly structured",
        morningAlarmUsage: "No alarm needed",
      },
      study_habits: {
        preferredStudyTime: "Morning",
        studyEnvironment: "Complete silence",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Everything in its place",
        sleepingLight: "Lights off",
        coolingPreference: "Ceiling fan preferred",
        sharingCommonItems: "Prefer keeping items separate",
      },
      social_preferences: {
        personalityPreference: "Introvert",
        socialInteraction: "Quiet & Independent",
        personalSpace: "High personal space",
        visitorComfort: "Prefer no room visitors",
        conflictResolution: "Written / polite check-in",
      },
    },
  },
  {
    id: "cohort-12",
    studentId: "RS-2026-0612",
    name: "Zoya Khan",
    department: "B.A. Psychology",
    preferredHall: "Orchid North Wing (Block C)",
    roomType: "Single",
    acPreference: "AC",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "08:30",
        sleepingTime: "00:30",
        chronotype: "Night owl",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Late Night",
        studyEnvironment: "Music allowed",
        studyLocation: "Room",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Mix of both",
      },
      room_environment: {
        roomVibe: "Balanced",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "Ambivert",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Occasional daytime visitors (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-13",
    studentId: "RS-2026-0613",
    name: "Anjali Iyer",
    department: "B.Tech Computer Science",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Quad Sharing",
    acPreference: "AC",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:45",
        sleepingTime: "22:45",
        chronotype: "Early bird",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Evening",
        studyEnvironment: "Complete silence",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Lights off",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "Ambivert",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Occasional daytime visitors (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-14",
    studentId: "RS-2026-0614",
    name: "Sneha Kulkarni",
    department: "B.Sc Statistics",
    preferredHall: "Lavender Crest Hall (Block B)",
    roomType: "Quad Sharing",
    acPreference: "AC",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "07:20",
        sleepingTime: "23:20",
        chronotype: "Flexible",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Afternoon",
        studyEnvironment: "Low noise",
        studyLocation: "Both",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Mix of both",
      },
      room_environment: {
        roomVibe: "Balanced",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Happy to share essentials",
      },
      social_preferences: {
        personalityPreference: "Extrovert",
        socialInteraction: "Social & Outgoing",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Visitors welcome (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-15",
    studentId: "RS-2026-0615",
    name: "Harshita Reddy",
    department: "B.Tech Chemical",
    preferredHall: "Violet Courtyard (Block A)",
    roomType: "Quad Sharing",
    acPreference: "Non-AC",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "06:30",
        sleepingTime: "22:30",
        chronotype: "Early bird",
        dailyRoutine: "Balanced routine",
        morningAlarmUsage: "Single gentle alarm",
      },
      study_habits: {
        preferredStudyTime: "Morning",
        studyEnvironment: "Complete silence",
        studyLocation: "Library",
        headphoneUsage: "Usually uses headphones",
        studyCollaboration: "Mix of both",
      },
      room_environment: {
        roomVibe: "Balanced",
        cleanlinessHabits: "Organized",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Lights off",
        coolingPreference: "Ceiling fan preferred",
        sharingCommonItems: "Ask before borrowing",
      },
      social_preferences: {
        personalityPreference: "Ambivert",
        socialInteraction: "Moderately Social",
        personalSpace: "Moderate boundaries",
        visitorComfort: "Occasional daytime visitors (within hostel rules)",
        conflictResolution: "Direct & calm conversation",
      },
    },
  },
  {
    id: "cohort-16",
    studentId: "RS-2026-0616",
    name: "Niharika Das",
    department: "B.Tech Aerospace",
    preferredHall: "Orchid North Wing (Block C)",
    roomType: "Quad Sharing",
    acPreference: "AC",
    mlData: {
      daily_lifestyle: {
        wakeUpTime: "08:45",
        sleepingTime: "00:45",
        chronotype: "Night owl",
        dailyRoutine: "Flexible / spontaneous",
        morningAlarmUsage: "Vibration / silent alarm",
      },
      study_habits: {
        preferredStudyTime: "Late Night",
        studyEnvironment: "Low noise",
        studyLocation: "Room",
        headphoneUsage: "Always uses headphones",
        studyCollaboration: "Study alone",
      },
      room_environment: {
        roomVibe: "Quiet room",
        cleanlinessHabits: "Very Neat",
        roomOrganization: "Tidy shared areas",
        sleepingLight: "Dim light",
        coolingPreference: "AC preferred",
        sharingCommonItems: "Prefer keeping items separate",
      },
      social_preferences: {
        personalityPreference: "Introvert",
        socialInteraction: "Quiet & Independent",
        personalSpace: "High personal space",
        visitorComfort: "Prefer no room visitors",
        conflictResolution: "Written / polite check-in",
      },
    },
  },
];

const INITIAL_REQUESTS: PortalRequest[] = [
  {
    id: "req-1",
    candidateId: "cand-1",
    studentName: "Meera Deshmukh",
    initials: "MD",
    academicYear: "2nd Year · B.Tech IT",
    direction: "Incoming",
    type: "Roommate Pair",
    message:
      "Hi Ananya! Our sleep schedules and Block B preferences match really closely. Would love to pair for Twin Sharing.",
    status: "Pending",
    submittedLabel: "2 hours ago (Sample)",
  },
  {
    id: "req-2",
    candidateId: "cand-3",
    studentName: "Kavya Subramanian",
    initials: "KS",
    academicYear: "1st Year · B.Des",
    direction: "Outgoing",
    type: "Group Invite",
    message:
      "Interested in forming a quiet-hours roommate pair for Fall 2026.",
    status: "Pending",
    submittedLabel: "Yesterday (Sample)",
  },
];

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function deriveSummaryFromQuestionnaire(
  next: PreferenceQuestionnaireState,
  fallback: LifestylePreferences
): LifestylePreferences {
  const chronotypeMap: Record<string, string> = {
    "Early bird": "Early Riser",
    "Night owl": "Night Owl",
    Flexible: "Balanced",
  };

  const sleepSchedule =
    chronotypeMap[next.dailyLifestyle.chronotype] || fallback.sleepSchedule;
  const socialPreference =
    next.socialPreferences.socialInteraction || fallback.socialPreference;
  const studyHabits =
    next.studyHabits.studyEnvironment === "Complete silence"
      ? "Silent Room Study"
      : next.studyHabits.studyLocation === "Library"
      ? "Library Focused"
      : next.studyHabits.headphoneUsage.includes("headphones")
      ? "Headphones / Desk"
      : fallback.studyHabits;
  const cleanliness =
    next.roomEnvironment.cleanlinessHabits || fallback.cleanliness;

  return {
    sleepSchedule,
    socialPreference,
    studyHabits,
    cleanliness,
    quietHours:
      next.dailyLifestyle.sleepingTime && next.dailyLifestyle.wakeUpTime
        ? `${next.dailyLifestyle.sleepingTime} – ${next.dailyLifestyle.wakeUpTime}`
        : fallback.quietHours,
  };
}

function hydrateQuestionnaireFromRow(
  row: SupabasePreferenceRow
): PreferenceQuestionnaireState {
  const ml = row.structured_lifestyle_ml ?? {};
  const acc = row.accommodation_preferences ?? {};
  const notes = row.human_review_notes ?? {};

  return {
    dailyLifestyle: {
      ...INITIAL_QUESTIONNAIRE_STATE.dailyLifestyle,
      ...(ml.daily_lifestyle ?? {}),
    },
    studyHabits: {
      ...INITIAL_QUESTIONNAIRE_STATE.studyHabits,
      ...(ml.study_habits ?? {}),
    },
    roomEnvironment: {
      ...INITIAL_QUESTIONNAIRE_STATE.roomEnvironment,
      ...(ml.room_environment ?? {}),
    },
    socialPreferences: {
      ...INITIAL_QUESTIONNAIRE_STATE.socialPreferences,
      ...(ml.social_preferences ?? {}),
    },
    accommodation: {
      ...INITIAL_QUESTIONNAIRE_STATE.accommodation,
      ...acc,
      preferredFacilities: Array.isArray(acc.preferredFacilities)
        ? acc.preferredFacilities
        : INITIAL_QUESTIONNAIRE_STATE.accommodation.preferredFacilities,
      campusLocationPreferences: Array.isArray(acc.campusLocationPreferences)
        ? acc.campusLocationPreferences
        : INITIAL_QUESTIONNAIRE_STATE.accommodation.campusLocationPreferences,
    },
    additionalDescription:
      typeof notes.additional_description === "string"
        ? notes.additional_description
        : "",
  };
}

function mapOtherStudentToSeed(
  prefRow: SupabasePreferenceRow,
  profileRow?: SupabaseProfileRow
): CandidateSeed {
  const name = profileRow?.full_name?.trim() || "Registered Student";
  const mlData: StructuredLifestyleML = prefRow.structured_lifestyle_ml ?? {};
  const chronotype = mlData.daily_lifestyle?.chronotype;
  const sleepSchedule: RoommateCandidate["sleepSchedule"] =
    chronotype === "Night owl"
      ? "Night Owl"
      : chronotype === "Flexible"
      ? "Balanced"
      : "Early Riser";

  const socialRaw = mlData.social_preferences?.socialInteraction;
  const socialPreference: RoommateCandidate["socialPreference"] =
    socialRaw === "Quiet & Independent" ||
    socialRaw === "Moderately Social" ||
    socialRaw === "Social & Outgoing"
      ? socialRaw
      : "Moderately Social";

  const studyEnv = mlData.study_habits?.studyEnvironment;
  const studyLoc = mlData.study_habits?.studyLocation;
  const studyHabits: RoommateCandidate["studyHabits"] =
    studyEnv === "Complete silence"
      ? "Silent Room Study"
      : studyLoc === "Library"
      ? "Library Focused"
      : "Headphones / Desk";

  const cleanRaw = mlData.room_environment?.cleanlinessHabits;
  const cleanliness: RoommateCandidate["cleanliness"] =
    cleanRaw === "Very Neat" ||
    cleanRaw === "Organized" ||
    cleanRaw === "Relaxed"
      ? cleanRaw
      : "Organized";

  return {
    id: prefRow.user_id,
    studentId: profileRow?.student_id?.trim() || "RS-REG",
    email: profileRow?.email?.trim() || undefined,
    name,
    initials: computeInitials(name),
    academicYear: profileRow?.academic_year?.trim() || "Student",
    department: profileRow?.department?.trim() || "University Hostel",
    preferredHall:
      prefRow.accommodation_preferences?.preferredHostelBlock ||
      profileRow?.preferred_hall ||
      "Lavender Crest Hall (Block B)",
    roomType:
      prefRow.accommodation_preferences?.roomType ||
      profileRow?.room_type ||
      "Double",
    acPreference:
      prefRow.accommodation_preferences?.acPreference || undefined,
    sleepSchedule,
    socialPreference,
    studyHabits,
    cleanliness,
    bio:
      profileRow?.bio?.trim() ||
      "Registered RoomSync student with submitted lifestyle preferences.",
    mlData,
    isRealStudent: true,
  };
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<PortalRole>("student");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);

  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [preferences, setPreferences] = useState<LifestylePreferences>(
    INITIAL_PREFERENCES
  );
  const [questionnaire, setQuestionnaire] =
    useState<PreferenceQuestionnaireState>(INITIAL_QUESTIONNAIRE_STATE);
  const [questionnaireStatus, setQuestionnaireStatus] = useState<
    "editing" | "draft" | "submitted"
  >("editing");
  const [realStudentSeeds, setRealStudentSeeds] = useState<CandidateSeed[]>([]);
  const [allocatedRoom, setAllocatedRoom] =
    useState<PublishedRoomAllocation | null>(null);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([
    "cand-1",
    "cand-2",
  ]);
  const [requests, setRequests] = useState<PortalRequest[]>(INITIAL_REQUESTS);
  const [group, setGroup] = useState<RoommateGroup | null>(null);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const resetToDemoFallback = useCallback(() => {
    setUserId(null);
    setRole("student");
    setLastSyncMessage(null);
    setProfile(INITIAL_PROFILE);
    setPreferences(INITIAL_PREFERENCES);
    setQuestionnaire(INITIAL_QUESTIONNAIRE_STATE);
    setQuestionnaireStatus("editing");
    setRealStudentSeeds([]);
    setAllocatedRoom(null);
  }, []);

  const hydrateAuthenticatedUser = useCallback(async (user: User) => {
    const supabase = createClient();
    if (!supabase) return;

    setUserId(user.id);
    const metaRole: PortalRole =
      user.user_metadata?.role === "warden" ? "warden" : "student";

    // 1. Fetch or initialize student_profiles row
    const { data: profileRow } = await supabase
      .from("student_profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle<SupabaseProfileRow>();

    if (profileRow) {
      const resolvedRole: PortalRole =
        profileRow.role === "warden" ||
        (!profileRow.role && metaRole === "warden")
          ? "warden"
          : "student";
      setRole(resolvedRole);

      const fullName =
        profileRow.full_name?.trim() ||
        (typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : resolvedRole === "warden"
            ? "Hostel Warden"
            : "Student");
      setProfile({
        name: fullName,
        initials: computeInitials(fullName),
        studentId:
          profileRow.student_id ||
          (resolvedRole === "warden" ? "Warden Staff" : "Pending ID"),
        email: profileRow.email || user.email || "",
        academicYear: profileRow.academic_year || "1st Year (Freshman)",
        department: profileRow.department || "General Studies",
        preferredHall:
          profileRow.preferred_hall || "Lavender Crest Hall (Block B)",
        roomType: profileRow.room_type || "Twin Sharing · AC",
        bio: profileRow.bio || "",
      });
    } else {
      setRole(metaRole);
      const metaName =
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : user.email?.split("@")[0] ||
            (metaRole === "warden" ? "Hostel Warden" : "Student");
      const metaStudentId =
        typeof user.user_metadata?.student_id === "string" &&
        user.user_metadata.student_id.trim()
          ? user.user_metadata.student_id.trim()
          : null;
      const metaDept =
        typeof user.user_metadata?.department === "string"
          ? user.user_metadata.department
          : "";
      const metaYear =
        typeof user.user_metadata?.academic_year === "string"
          ? user.user_metadata.academic_year
          : metaRole === "warden"
            ? "Hostel Administration"
            : "1st Year (Freshman)";

      const { error: upsertErr } = await supabase.from("student_profiles").upsert({
        id: user.id,
        full_name: metaName,
        email: user.email || "",
        student_id: metaStudentId,
        department: metaDept,
        academic_year: metaYear,
        role: metaRole,
      });

      if (upsertErr) {
        await supabase.from("student_profiles").upsert({
          id: user.id,
          full_name: metaName,
          email: user.email || "",
          student_id: metaStudentId,
          department: metaDept,
          academic_year: metaYear,
        });
      }

      setProfile({
        name: metaName,
        initials: computeInitials(metaName),
        studentId:
          metaStudentId ||
          (metaRole === "warden" ? "Warden Staff" : "Pending ID"),
        email: user.email || "",
        academicYear: metaYear,
        department: metaDept || "General Studies",
        preferredHall: "Lavender Crest Hall (Block B)",
        roomType: "Twin Sharing · AC",
        bio: "",
      });
    }

    // 2. Fetch student's own draft and submitted roommate_preferences rows
    const { data: prefRows } = await supabase
      .from("roommate_preferences")
      .select(
        "user_id, record_kind, structured_lifestyle_ml, accommodation_preferences, human_review_notes"
      )
      .eq("user_id", user.id)
      .in("record_kind", ["draft", "submitted"])
      .returns<SupabasePreferenceRow[]>();

    if (prefRows && prefRows.length > 0) {
      const submittedRow = prefRows.find((r) => r.record_kind === "submitted");
      const draftRow = prefRows.find((r) => r.record_kind === "draft");
      const activeRow = submittedRow ?? draftRow;

      if (activeRow) {
        const hydrated = hydrateQuestionnaireFromRow(activeRow);
        setQuestionnaire(hydrated);
        setQuestionnaireStatus(activeRow.record_kind);
        setPreferences((prev) =>
          deriveSummaryFromQuestionnaire(hydrated, prev)
        );
      }
    }

    // 3. Fetch other students' submitted preferences if permitted by RLS/views
    const { data: otherPrefRows, error: otherPrefError } = await supabase
      .from("roommate_preferences")
      .select(
        "user_id, record_kind, structured_lifestyle_ml, accommodation_preferences, human_review_notes"
      )
      .eq("record_kind", "submitted")
      .neq("user_id", user.id)
      .returns<SupabasePreferenceRow[]>();

    if (!otherPrefError && otherPrefRows && otherPrefRows.length > 0) {
      const otherIds = otherPrefRows.map((r) => r.user_id);
      const { data: otherProfiles } = await supabase
        .from("student_profiles")
        .select(
          "id, student_id, full_name, email, academic_year, department, preferred_hall, room_type, bio"
        )
        .in("id", otherIds)
        .returns<SupabaseProfileRow[]>();

      const profileMap = new Map(
        (otherProfiles ?? []).map((p) => [p.id, p])
      );
      setRealStudentSeeds(
        otherPrefRows.map((row) =>
          mapOtherStudentToSeed(row, profileMap.get(row.user_id))
        )
      );
    } else {
      setRealStudentSeeds([]);
    }

    // 4. Fetch logged-in student's published room from public.room_allocations
    const userEmail = (profileRow?.email || user.email || "")
      .trim()
      .toLowerCase();
    const userStudentId = (
      profileRow?.student_id ||
      (typeof user.user_metadata?.student_id === "string"
        ? user.user_metadata.student_id
        : "")
    )
      .trim()
      .toLowerCase();
    const { data: allocationRows, error: allocationError } = await supabase
      .from("room_allocations")
      .select("*")
      .eq("status", "published");

    if (!allocationError && Array.isArray(allocationRows)) {
      const matchedRow = allocationRows.find((row) => {
        const rawMembers = (row as Record<string, unknown>).members;
        if (!Array.isArray(rawMembers)) return false;
        return rawMembers.some((member) => {
          if (!member || typeof member !== "object") return false;
          const rec = member as Record<string, unknown>;
          const mId = typeof rec.id === "string" ? rec.id.trim() : "";
          const mEmail =
            typeof rec.email === "string" ? rec.email.trim().toLowerCase() : "";
          const mStudentId =
            typeof rec.student_id === "string"
              ? rec.student_id.trim().toLowerCase()
              : typeof rec.studentId === "string"
                ? rec.studentId.trim().toLowerCase()
                : "";
          return (
            (mId !== "" && mId === user.id) ||
            (mEmail !== "" && userEmail !== "" && mEmail === userEmail) ||
            (mStudentId !== "" &&
              userStudentId !== "" &&
              mStudentId === userStudentId)
          );
        });
      }) as Record<string, unknown> | undefined;

      if (matchedRow) {
        const rawMembers = Array.isArray(matchedRow.members)
          ? matchedRow.members
          : [];
        const parsedMembers: PublishedRoomMember[] = rawMembers
          .filter(
            (m): m is Record<string, unknown> =>
              Boolean(m) && typeof m === "object"
          )
          .map((m, idx) => ({
            id: typeof m.id === "string" ? m.id : `member-${idx}`,
            name: typeof m.name === "string" ? m.name : "Roommate",
            department:
              typeof m.department === "string"
                ? m.department
                : "University Hostel",
            studentId:
              typeof m.student_id === "string"
                ? m.student_id
                : typeof m.studentId === "string"
                  ? m.studentId
                  : "Pending ID",
            email: typeof m.email === "string" ? m.email : undefined,
          }));

        const rawTraits = Array.isArray(matchedRow.matched_traits)
          ? matchedRow.matched_traits
          : Array.isArray(matchedRow.matchedTraits)
            ? matchedRow.matchedTraits
            : [];
        const parsedTraits = rawTraits.filter(
          (t): t is string => typeof t === "string" && t.trim().length > 0
        );

        setAllocatedRoom({
          roomNumber:
            typeof matchedRow.room_number === "string"
              ? matchedRow.room_number
              : typeof matchedRow.roomNumber === "string"
                ? matchedRow.roomNumber
                : "Assigned",
          hostelBlock:
            typeof matchedRow.hostel_block === "string"
              ? matchedRow.hostel_block
              : typeof matchedRow.hall === "string"
                ? matchedRow.hall
                : "Hostel Block",
          acType:
            typeof matchedRow.ac_type === "string"
              ? matchedRow.ac_type
              : typeof matchedRow.acType === "string"
                ? matchedRow.acType
                : "AC",
          roomType:
            typeof matchedRow.room_type === "string"
              ? matchedRow.room_type
              : "Quad Sharing",
          averageCompatibility:
            typeof matchedRow.average_compatibility === "number"
              ? matchedRow.average_compatibility
              : typeof matchedRow.averageCompatibility === "number"
                ? matchedRow.averageCompatibility
                : 0,
          matchedTraits: parsedTraits,
          members: parsedMembers,
        });
      } else {
        setAllocatedRoom(null);
      }
    } else {
      setAllocatedRoom(null);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    let isMounted = true;

    const initSession = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (user) {
        await hydrateAuthenticatedUser(user);
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        void hydrateAuthenticatedUser(session.user);
      } else {
        resetToDemoFallback();
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateAuthenticatedUser, resetToDemoFallback]);

  // Dynamically score and sort candidates whenever questionnaire or real students change
  const candidates = useMemo<RoommateCandidate[]>(() => {
    const userMl = toStructuredLifestyleML(questionnaire);

    const scoreSeed = (seed: CandidateSeed): RoommateCandidate => {
      const { score, matchedTraits } = computePairwiseCompatibility(
        userMl,
        seed.mlData
      );
      return {
        id: seed.id,
        name: seed.name,
        initials: seed.initials,
        academicYear: seed.academicYear,
        department: seed.department,
        preferredHall: seed.preferredHall,
        sleepSchedule: seed.sleepSchedule,
        socialPreference: seed.socialPreference,
        studyHabits: seed.studyHabits,
        cleanliness: seed.cleanliness,
        compatibilityScore: score,
        bio: seed.bio,
        tags: matchedTraits,
        isRealStudent: seed.isRealStudent,
      };
    };

    const scoredReal = realStudentSeeds
      .map(scoreSeed)
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore);

    const scoredSamples = SAMPLE_CANDIDATE_SEEDS.map(scoreSeed).sort(
      (a, b) => b.compatibilityScore - a.compatibilityScore
    );

    return [...scoredReal, ...scoredSamples];
  }, [questionnaire, realStudentSeeds]);

  // Combined cohort for Warden 4-member room allocation (16+ students across Block A, B, C)
  const allStudentsForAllocation = useMemo<AllocationStudent[]>(() => {
    const mapSeedToAllocation = (seed: CandidateSeed): AllocationStudent => ({
      id: seed.id,
      name: seed.name,
      studentId: seed.studentId,
      department: seed.department,
      email: seed.email,
      preferredHall: seed.preferredHall,
      roomType: seed.roomType,
      acPreference: seed.acPreference,
      mlData: seed.mlData,
      isRealStudent: seed.isRealStudent,
    });

    const baseCohort: AllocationStudent[] = [
      ...realStudentSeeds.map(mapSeedToAllocation),
      ...SAMPLE_CANDIDATE_SEEDS.map(mapSeedToAllocation),
      ...ALLOCATION_EXTRA_COHORT,
    ];

    // Wardens manage rooms rather than occupying student beds
    if (role === "warden") {
      return baseCohort;
    }

    const currentUserStudent: AllocationStudent = {
      id: userId ?? "current-student",
      name: profile.name,
      studentId: profile.studentId,
      department: profile.department,
      email: profile.email || undefined,
      preferredHall:
        questionnaire.accommodation.preferredHostelBlock &&
        questionnaire.accommodation.preferredHostelBlock !== "No preference"
          ? questionnaire.accommodation.preferredHostelBlock
          : profile.preferredHall,
      roomType: questionnaire.accommodation.roomType || profile.roomType,
      acPreference: questionnaire.accommodation.acPreference,
      mlData: toStructuredLifestyleML(questionnaire),
      isCurrentUser: true,
      isRealStudent: Boolean(userId),
    };

    return [currentUserStudent, ...baseCohort];
  }, [profile, questionnaire, realStudentSeeds, role, userId]);

  const runRoomAllocation = useCallback(
    (hallFilter?: string): AllocatedRoom[] => {
      const targetStudents =
        hallFilter && hallFilter !== "All Halls"
          ? allStudentsForAllocation.filter(
              (s) => s.preferredHall === hallFilter
            )
          : allStudentsForAllocation;

      return allocateFourMemberRooms(targetStudents);
    },
    [allStudentsForAllocation]
  );

  const signOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    resetToDemoFallback();
  };

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setProfile((prev) => {
      const updatedName = patch.name !== undefined ? patch.name : prev.name;
      const next: StudentProfile = {
        ...prev,
        ...patch,
        initials:
          patch.name !== undefined
            ? computeInitials(updatedName)
            : prev.initials,
      };

      if (userId) {
        const supabase = createClient();
        if (supabase) {
          void supabase.from("student_profiles").upsert({
            id: userId,
            full_name: next.name,
            email: next.email,
            academic_year: next.academicYear,
            department: next.department,
            preferred_hall: next.preferredHall,
            room_type: next.roomType,
            bio: next.bio,
          });
        }
      }

      return next;
    });
  };

  const updatePreferences = (patch: Partial<LifestylePreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  };

  const syncSummaryFromQuestionnaire = (next: PreferenceQuestionnaireState) => {
    setPreferences((prev) => deriveSummaryFromQuestionnaire(next, prev));
  };

  const updateQuestionnaire = (next: PreferenceQuestionnaireState) => {
    setQuestionnaire(next);
    setQuestionnaireStatus("editing");
    setLastSyncMessage(null);
    syncSummaryFromQuestionnaire(next);
  };

  const persistPreferencesToSupabase = async (
    recordKind: "draft" | "submitted",
    next: PreferenceQuestionnaireState
  ) => {
    setQuestionnaire(next);
    setQuestionnaireStatus(recordKind);
    syncSummaryFromQuestionnaire(next);

    if (!userId) {
      setLastSyncMessage(
        "Preview mode: Sign in to save permanently to Supabase"
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setLastSyncMessage(
        "Preview mode: Supabase client not configured in .env.local"
      );
      return;
    }

    setIsSaving(true);
    setLastSyncMessage(null);
    try {
      const { error } = await supabase.from("roommate_preferences").upsert(
        {
          user_id: userId,
          record_kind: recordKind,
          structured_lifestyle_ml: {
            daily_lifestyle: next.dailyLifestyle,
            study_habits: next.studyHabits,
            room_environment: next.roomEnvironment,
            social_preferences: next.socialPreferences,
          },
          accommodation_preferences: next.accommodation,
          human_review_notes: {
            additional_description: next.additionalDescription.trim() || null,
            ml_verified: false,
          },
        },
        { onConflict: "user_id,record_kind" }
      );

      if (error) {
        setLastSyncMessage(`Supabase save failed: ${error.message}`);
      } else {
        setLastSyncMessage(
          recordKind === "draft"
            ? "Saved to Supabase database"
            : "Submitted to Supabase database"
        );
      }
    } catch {
      setLastSyncMessage("Unexpected error while syncing with Supabase.");
    } finally {
      setIsSaving(false);
    }
  };

  const saveQuestionnaireDraft = async (next: PreferenceQuestionnaireState) => {
    await persistPreferencesToSupabase("draft", next);
  };

  const submitQuestionnaire = async (next: PreferenceQuestionnaireState) => {
    await persistPreferencesToSupabase("submitted", next);
  };

  const resetQuestionnaire = () => {
    setQuestionnaire(INITIAL_QUESTIONNAIRE_STATE);
    setQuestionnaireStatus("editing");
    setLastSyncMessage(null);
    syncSummaryFromQuestionnaire(INITIAL_QUESTIONNAIRE_STATE);
  };

  const toggleFavourite = (id: string) => {
    setFavouriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const updateRequestStatus = (
    requestId: string,
    status: PortalRequest["status"]
  ) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === requestId ? { ...req, status } : req))
    );
  };

  const sendPairRequest = (candidate: RoommateCandidate) => {
    setRequests((prev) => {
      const exists = prev.some(
        (r) => r.candidateId === candidate.id && r.status === "Pending"
      );
      if (exists) return prev;
      return [
        {
          id: `req-${Date.now()}`,
          candidateId: candidate.id,
          studentName: candidate.name,
          initials: candidate.initials,
          academicYear: `${candidate.academicYear} · ${candidate.department}`,
          direction: "Outgoing",
          type: "Roommate Pair",
          message: `Sent roommate pairing preview request to ${candidate.name}.`,
          status: "Pending",
          submittedLabel: "Just now (Preview)",
        },
        ...prev,
      ];
    });
  };

  const createGroup = (
    name: string,
    memberIds: string[],
    preferredHall: string
  ) => {
    setGroup({ name, memberIds, preferredHall });
  };

  const leaveGroup = () => {
    setGroup(null);
  };

  const submitApplicationPreview = () => {
    setApplicationSubmitted(true);
  };

  const applicationStatus = {
    term: "Fall 2026 Academic Term",
    stage: applicationSubmitted
      ? "Preview Submitted (Awaiting Housing Office)"
      : "Roommate Selection Open",
    step: applicationSubmitted ? 3 : 2,
    totalSteps: 4,
    preferredHall: profile.preferredHall,
    roomType: profile.roomType,
    submitted: applicationSubmitted,
  };

  return (
    <PortalContext.Provider
      value={{
        userId,
        role,
        isAuthenticated: userId !== null,
        isSaving,
        lastSyncMessage,
        signOut,
        profile,
        updateProfile,
        preferences,
        updatePreferences,
        questionnaire,
        questionnaireStatus,
        updateQuestionnaire,
        saveQuestionnaireDraft,
        submitQuestionnaire,
        resetQuestionnaire,
        candidates,
        allStudentsForAllocation,
        runRoomAllocation,
        allocatedRoom,
        favouriteIds,
        toggleFavourite,
        requests,
        updateRequestStatus,
        sendPairRequest,
        group,
        createGroup,
        leaveGroup,
        applicationStatus,
        submitApplicationPreview,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal must be used within a PortalProvider");
  }
  return ctx;
}
