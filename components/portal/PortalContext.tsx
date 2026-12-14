"use client";

import { createContext, useContext, useState } from "react";
import {
  INITIAL_QUESTIONNAIRE_STATE,
  type PreferenceQuestionnaireState,
} from "@/components/portal/preferenceSchema";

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
  socialPreference: "Quiet & Independent" | "Moderately Social" | "Social & Outgoing";
  studyHabits: "Silent Room Study" | "Headphones / Desk" | "Library Focused";
  cleanliness: "Very Neat" | "Organized" | "Relaxed";
  compatibilityScore: number;
  bio: string;
  tags: string[];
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

interface PortalContextValue {
  profile: StudentProfile;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  preferences: LifestylePreferences;
  updatePreferences: (patch: Partial<LifestylePreferences>) => void;
  questionnaire: PreferenceQuestionnaireState;
  questionnaireStatus: "editing" | "draft" | "submitted";
  updateQuestionnaire: (next: PreferenceQuestionnaireState) => void;
  saveQuestionnaireDraft: (next: PreferenceQuestionnaireState) => void;
  submitQuestionnaire: (next: PreferenceQuestionnaireState) => void;
  candidates: RoommateCandidate[];
  favouriteIds: string[];
  toggleFavourite: (id: string) => void;
  requests: PortalRequest[];
  updateRequestStatus: (
    requestId: string,
    status: PortalRequest["status"]
  ) => void;
  sendPairRequest: (candidate: RoommateCandidate) => void;
  group: RoommateGroup | null;
  createGroup: (name: string, memberIds: string[], preferredHall: string) => void;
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

const SAMPLE_CANDIDATES: RoommateCandidate[] = [
  {
    id: "cand-1",
    name: "Meera Deshmukh",
    initials: "MD",
    academicYear: "2nd Year",
    department: "B.Tech Information Tech",
    preferredHall: "Lavender Crest Hall (Block B)",
    sleepSchedule: "Early Riser",
    socialPreference: "Moderately Social",
    studyHabits: "Silent Room Study",
    cleanliness: "Very Neat",
    compatibilityScore: 96,
    bio: "Morning runner who keeps shared desks organized. Prefers quiet study after 8 PM and friendly weekend chats.",
    tags: ["Morning Routine", "Desk Study", "Tidy Space"],
  },
  {
    id: "cand-2",
    name: "Riya Kulkarni",
    initials: "RK",
    academicYear: "2nd Year",
    department: "B.Sc Data Science",
    preferredHall: "Lavender Crest Hall (Block B)",
    sleepSchedule: "Balanced",
    socialPreference: "Quiet & Independent",
    studyHabits: "Headphones / Desk",
    cleanliness: "Very Neat",
    compatibilityScore: 92,
    bio: "Enjoys a peaceful room environment, always uses headphones for music or lectures, and values mutual boundaries.",
    tags: ["Headphone User", "Respects Space", "Neat"],
  },
  {
    id: "cand-3",
    name: "Kavya Subramanian",
    initials: "KS",
    academicYear: "1st Year",
    department: "B.Des Product Design",
    preferredHall: "Violet Courtyard (Block A)",
    sleepSchedule: "Early Riser",
    socialPreference: "Moderately Social",
    studyHabits: "Library Focused",
    cleanliness: "Organized",
    compatibilityScore: 89,
    bio: "Spends most evenings in the design studio or central library. Keeps the room clean and sleeps before 11:30 PM.",
    tags: ["Library Study", "Creative", "Early Sleeper"],
  },
  {
    id: "cand-4",
    name: "Diya Chatterjee",
    initials: "DC",
    academicYear: "3rd Year",
    department: "B.A. Economics",
    preferredHall: "Lavender Crest Hall (Block B)",
    sleepSchedule: "Balanced",
    socialPreference: "Social & Outgoing",
    studyHabits: "Library Focused",
    cleanliness: "Organized",
    compatibilityScore: 84,
    bio: "Active in campus debate club, studies mostly at the library, and likes an inviting, tidy room.",
    tags: ["Campus Clubs", "Balanced Sleep", "Friendly"],
  },
  {
    id: "cand-5",
    name: "Sana Mirza",
    initials: "SM",
    academicYear: "2nd Year",
    department: "B.Tech Electronics",
    preferredHall: "Orchid North Wing (Block C)",
    sleepSchedule: "Night Owl",
    socialPreference: "Quiet & Independent",
    studyHabits: "Headphones / Desk",
    cleanliness: "Very Neat",
    compatibilityScore: 78,
    bio: "Late-night coder who works quietly with a dim desk lamp and headphones. Very particular about room cleanliness.",
    tags: ["Late Coder", "Minimal Noise", "Clean"],
  },
  {
    id: "cand-6",
    name: "Tanvi Joshi",
    initials: "TJ",
    academicYear: "1st Year",
    department: "B.Sc Biotechnology",
    preferredHall: "Violet Courtyard (Block A)",
    sleepSchedule: "Early Riser",
    socialPreference: "Social & Outgoing",
    studyHabits: "Silent Room Study",
    cleanliness: "Relaxed",
    compatibilityScore: 75,
    bio: "Early morning lab classes, friendly personality, and easygoing about day-to-day shared living.",
    tags: ["Early Labs", "Easygoing", "Warm"],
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

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [preferences, setPreferences] = useState<LifestylePreferences>(
    INITIAL_PREFERENCES
  );
  const [questionnaire, setQuestionnaire] =
    useState<PreferenceQuestionnaireState>(INITIAL_QUESTIONNAIRE_STATE);
  const [questionnaireStatus, setQuestionnaireStatus] = useState<
    "editing" | "draft" | "submitted"
  >("editing");
  const [favouriteIds, setFavouriteIds] = useState<string[]>([
    "cand-1",
    "cand-2",
  ]);
  const [requests, setRequests] = useState<PortalRequest[]>(INITIAL_REQUESTS);
  const [group, setGroup] = useState<RoommateGroup | null>(null);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const updatePreferences = (patch: Partial<LifestylePreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  };

  const syncSummaryFromQuestionnaire = (next: PreferenceQuestionnaireState) => {
    const chronotypeMap: Record<string, string> = {
      "Early bird": "Early Riser",
      "Night owl": "Night Owl",
      Flexible: "Balanced",
    };
    const sleepSchedule =
      chronotypeMap[next.dailyLifestyle.chronotype] ||
      preferences.sleepSchedule;
    const socialPreference =
      next.socialPreferences.socialInteraction || preferences.socialPreference;
    const studyHabits =
      next.studyHabits.studyEnvironment === "Complete silence"
        ? "Silent Room Study"
        : next.studyHabits.studyLocation === "Library"
        ? "Library Focused"
        : next.studyHabits.headphoneUsage.includes("headphones")
        ? "Headphones / Desk"
        : preferences.studyHabits;
    const cleanliness =
      next.roomEnvironment.cleanlinessHabits || preferences.cleanliness;

    setPreferences((prev) => ({
      ...prev,
      sleepSchedule,
      socialPreference,
      studyHabits,
      cleanliness,
      quietHours:
        next.dailyLifestyle.sleepingTime && next.dailyLifestyle.wakeUpTime
          ? `${next.dailyLifestyle.sleepingTime} – ${next.dailyLifestyle.wakeUpTime}`
          : prev.quietHours,
    }));
  };

  const updateQuestionnaire = (next: PreferenceQuestionnaireState) => {
    setQuestionnaire(next);
    setQuestionnaireStatus("editing");
    syncSummaryFromQuestionnaire(next);
  };

  const saveQuestionnaireDraft = (next: PreferenceQuestionnaireState) => {
    setQuestionnaire(next);
    setQuestionnaireStatus("draft");
    syncSummaryFromQuestionnaire(next);
  };

  const submitQuestionnaire = (next: PreferenceQuestionnaireState) => {
    setQuestionnaire(next);
    setQuestionnaireStatus("submitted");
    syncSummaryFromQuestionnaire(next);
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
        profile,
        updateProfile,
        preferences,
        updatePreferences,
        questionnaire,
        questionnaireStatus,
        updateQuestionnaire,
        saveQuestionnaireDraft,
        submitQuestionnaire,
        candidates: SAMPLE_CANDIDATES,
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
