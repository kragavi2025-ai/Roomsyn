"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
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

interface CandidateSeed
  extends Omit<RoommateCandidate, "compatibilityScore" | "tags"> {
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
  profile_submitted?: boolean | null;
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
  isAuthResolved: boolean;
  isSaving: boolean;
  isLoadingStudents: boolean;
  studentsLoadError: string | null;
  lastSyncMessage: string | null;
  signOut: () => Promise<void>;
  refreshRealStudents: () => Promise<void>;
  profile: StudentProfile;
  profileSubmitted: boolean;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  saveProfileChanges: (
    draftPatch?: Partial<StudentProfile>
  ) => Promise<{ ok: boolean; error?: string }>;
  submitProfile: (
    draftPatch?: Partial<StudentProfile>
  ) => Promise<{ ok: boolean; error?: string }>;
  unlockProfileForEdit: () => Promise<void>;
  preferences: LifestylePreferences;
  updatePreferences: (patch: Partial<LifestylePreferences>) => void;
  questionnaire: PreferenceQuestionnaireState;
  questionnaireStatus: "editing" | "draft" | "submitted";
  updateQuestionnaire: (next: PreferenceQuestionnaireState) => void;
  saveQuestionnaireDraft: (
    next: PreferenceQuestionnaireState
  ) => Promise<{ ok: boolean; message: string }>;
  submitQuestionnaire: (
    next: PreferenceQuestionnaireState
  ) => Promise<{ ok: boolean; message: string }>;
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

const EMPTY_PROFILE: StudentProfile = {
  name: "",
  initials: "",
  studentId: "",
  email: "",
  academicYear: "",
  department: "",
  preferredHall: "",
  roomType: "",
  bio: "",
};

const EMPTY_PREFERENCES: LifestylePreferences = {
  sleepSchedule: "",
  socialPreference: "",
  studyHabits: "",
  cleanliness: "",
  quietHours: "",
};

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

function mapStudentProfileToSeed(
  profileRow: SupabaseProfileRow,
  prefRow?: SupabasePreferenceRow
): CandidateSeed {
  const name = profileRow.full_name?.trim() || "Registered Student";
  const mlData: StructuredLifestyleML = prefRow?.structured_lifestyle_ml ?? {};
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
    id: profileRow.id,
    studentId: profileRow.student_id?.trim() || "Pending ID",
    email: profileRow.email?.trim() || undefined,
    name,
    initials: computeInitials(name),
    academicYear: profileRow.academic_year?.trim() || "Student",
    department: profileRow.department?.trim() || "University Hostel",
    preferredHall:
      prefRow?.accommodation_preferences?.preferredHostelBlock &&
      prefRow.accommodation_preferences.preferredHostelBlock !== "No preference"
        ? prefRow.accommodation_preferences.preferredHostelBlock
        : profileRow.preferred_hall?.trim() || "Lavender Crest Hall (Block B)",
    roomType:
      prefRow?.accommodation_preferences?.roomType ||
      profileRow.room_type?.trim() ||
      "Quad Sharing",
    acPreference:
      prefRow?.accommodation_preferences?.acPreference || undefined,
    sleepSchedule,
    socialPreference,
    studyHabits,
    cleanliness,
    bio:
      profileRow.bio?.trim() ||
      (prefRow
        ? "Registered RoomSync student with submitted lifestyle preferences."
        : "Registered RoomSync student profile."),
    mlData,
    isRealStudent: true,
  };
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [userId, setUserId] = useState<string | null>(null);
  const [role, setRole] = useState<PortalRole>("student");
  const [isAuthResolved, setIsAuthResolved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [studentsLoadError, setStudentsLoadError] = useState<string | null>(
    null
  );
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);

  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [profileSubmitted, setProfileSubmitted] = useState(false);
  const [preferences, setPreferences] =
    useState<LifestylePreferences>(EMPTY_PREFERENCES);
  const [questionnaire, setQuestionnaire] =
    useState<PreferenceQuestionnaireState>(INITIAL_QUESTIONNAIRE_STATE);
  const [questionnaireStatus, setQuestionnaireStatus] = useState<
    "editing" | "draft" | "submitted"
  >("editing");
  const [realStudentSeeds, setRealStudentSeeds] = useState<CandidateSeed[]>([]);
  const [allocatedRoom, setAllocatedRoom] =
    useState<PublishedRoomAllocation | null>(null);
  const [favouriteIds, setFavouriteIds] = useState<string[]>([]);
  const [requests, setRequests] = useState<PortalRequest[]>([]);
  const [group, setGroup] = useState<RoommateGroup | null>(null);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const resetToSignedOutState = useCallback(() => {
    setUserId(null);
    setRole("student");
    setLastSyncMessage(null);
    setStudentsLoadError(null);
    setProfile(EMPTY_PROFILE);
    setProfileSubmitted(false);
    setPreferences(EMPTY_PREFERENCES);
    setQuestionnaire(INITIAL_QUESTIONNAIRE_STATE);
    setQuestionnaireStatus("editing");
    setRealStudentSeeds([]);
    setAllocatedRoom(null);
    setFavouriteIds([]);
    setRequests([]);
    setGroup(null);
    setApplicationSubmitted(false);
  }, []);

  const fetchRealStudentCohort = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) {
      setRealStudentSeeds([]);
      setStudentsLoadError("Supabase client is not configured.");
      return;
    }

    setIsLoadingStudents(true);
    setStudentsLoadError(null);

    try {
      const { data: studentProfiles, error: profilesError } = await supabase
        .from("student_profiles")
        .select(
          "id, student_id, full_name, email, academic_year, department, preferred_hall, room_type, bio, role"
        )
        .eq("role", "student")
        .returns<SupabaseProfileRow[]>();

      if (profilesError) {
        setRealStudentSeeds([]);
        setStudentsLoadError(profilesError.message);
        return;
      }

      if (!studentProfiles || studentProfiles.length === 0) {
        setRealStudentSeeds([]);
        return;
      }

      const studentIds = studentProfiles.map((p) => p.id);
      const { data: prefRows } = await supabase
        .from("roommate_preferences")
        .select(
          "user_id, record_kind, structured_lifestyle_ml, accommodation_preferences, human_review_notes"
        )
        .in("user_id", studentIds)
        .in("record_kind", ["submitted", "draft"])
        .returns<SupabasePreferenceRow[]>();

      const prefMap = new Map<string, SupabasePreferenceRow>();
      for (const row of prefRows ?? []) {
        const existing = prefMap.get(row.user_id);
        // Prefer submitted over draft
        if (!existing || row.record_kind === "submitted") {
          prefMap.set(row.user_id, row);
        }
      }

      setRealStudentSeeds(
        studentProfiles.map((p) =>
          mapStudentProfileToSeed(p, prefMap.get(p.id))
        )
      );
    } catch {
      setRealStudentSeeds([]);
      setStudentsLoadError("Failed to load student profiles from Supabase.");
    } finally {
      setIsLoadingStudents(false);
    }
  }, []);

  const hydrateAuthenticatedUser = useCallback(
    async (user: User) => {
      const supabase = createClient();
      if (!supabase) return;

      setUserId(user.id);

      // 1. Fetch or initialize student_profiles row (role resolved strictly from public.student_profiles)
      const { data: profileRow } = await supabase
        .from("student_profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle<SupabaseProfileRow>();

      if (profileRow) {
        const resolvedRole: PortalRole =
          profileRow.role === "warden" ? "warden" : "student";
        setRole(resolvedRole);
        setProfileSubmitted(
          Boolean(
            profileRow.profile_submitted === true ||
              user.user_metadata?.profile_submitted === true
          )
        );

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
          preferredHall: profileRow.preferred_hall?.trim() || "",
          roomType: profileRow.room_type?.trim() || "",
          bio: profileRow.bio || "",
        });
      } else {
        setRole("student");
        setProfileSubmitted(false);
        const metaName =
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : user.email?.split("@")[0] || "Student";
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
            : "1st Year (Freshman)";

        setProfile({
          name: metaName,
          initials: computeInitials(metaName),
          studentId: metaStudentId || "Pending ID",
          email: user.email || "",
          academicYear: metaYear,
          department: metaDept || "",
          preferredHall: "",
          roomType: "",
          bio: "",
        });
      }

      // 2. Fetch user's own draft and submitted roommate_preferences rows
      const { data: prefRows } = await supabase
        .from("roommate_preferences")
        .select(
          "user_id, record_kind, structured_lifestyle_ml, accommodation_preferences, human_review_notes"
        )
        .eq("user_id", user.id)
        .in("record_kind", ["draft", "submitted"])
        .returns<SupabasePreferenceRow[]>();

      if (prefRows && prefRows.length > 0) {
        const submittedRow = prefRows.find(
          (r) => r.record_kind === "submitted"
        );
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
      } else {
        setQuestionnaire(INITIAL_QUESTIONNAIRE_STATE);
        setQuestionnaireStatus("editing");
        setPreferences(EMPTY_PREFERENCES);
      }

      // 3. Fetch real students from public.student_profiles where role = 'student'
      await fetchRealStudentCohort();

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
              typeof rec.email === "string"
                ? rec.email.trim().toLowerCase()
                : "";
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
    },
    [fetchRealStudentCohort]
  );

  useEffect(() => {
    let isMounted = true;
    const supabase = createClient();

    if (!supabase) {
      void Promise.resolve().then(() => {
        if (isMounted) {
          setIsAuthResolved(true);
        }
      });
      return () => {
        isMounted = false;
      };
    }

    const initSession = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!isMounted) return;
        if (user) {
          await hydrateAuthenticatedUser(user);
        } else {
          resetToSignedOutState();
        }
      } finally {
        if (isMounted) {
          setIsAuthResolved(true);
        }
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        void hydrateAuthenticatedUser(session.user).finally(() => {
          if (isMounted) {
            setIsAuthResolved(true);
          }
        });
      } else {
        resetToSignedOutState();
        setIsAuthResolved(true);
        if (event === "SIGNED_OUT" && pathname !== "/login") {
          router.replace("/login");
          router.refresh();
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateAuthenticatedUser, pathname, resetToSignedOutState, router]);

  // Dynamically score and sort real Supabase student candidates (excluding current user)
  const candidates = useMemo<RoommateCandidate[]>(() => {
    const userMl = toStructuredLifestyleML(questionnaire);

    return realStudentSeeds
      .filter((seed) => seed.id !== userId)
      .map((seed): RoommateCandidate => {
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
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  }, [questionnaire, realStudentSeeds, userId]);

  // Real Supabase students strictly from public.student_profiles (role = 'student')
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
      isCurrentUser: seed.id === userId,
      isRealStudent: true,
    });

    const realCohort = realStudentSeeds.map(mapSeedToAllocation);

    if (
      userId &&
      role === "student" &&
      !realCohort.some((student) => student.id === userId)
    ) {
      realCohort.unshift({
        id: userId,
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
        isRealStudent: true,
      });
    }

    return realCohort;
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
    resetToSignedOutState();
    if (typeof window !== "undefined") {
      try {
        window.localStorage.clear();
        window.sessionStorage.clear();
      } catch {
        // Ignore storage access issues
      }
    }
    router.replace("/login");
    router.refresh();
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

  const persistProfileToSupabase = async (
    markSubmitted: boolean,
    draftPatch?: Partial<StudentProfile>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!userId) {
      return {
        ok: false,
        error: "Please sign in first to save your profile to Supabase.",
      };
    }

    const supabase = createClient();
    if (!supabase) {
      return {
        ok: false,
        error: "Supabase client is not configured.",
      };
    }

    const nextName =
      draftPatch?.name !== undefined ? draftPatch.name : profile.name;
    const committedProfile: StudentProfile = {
      ...profile,
      ...draftPatch,
      initials: computeInitials(nextName),
    };

    setIsSaving(true);
    try {
      const hasValidStudentId =
        committedProfile.studentId.trim().length > 0 &&
        committedProfile.studentId !== "Not Signed In" &&
        committedProfile.studentId !== "Pending ID" &&
        committedProfile.studentId !== "Warden Staff";

      const upsertPayload: Record<string, unknown> = {
        id: userId,
        full_name: committedProfile.name.trim(),
        email: committedProfile.email.trim(),
        academic_year: committedProfile.academicYear,
        department: committedProfile.department.trim(),
        preferred_hall: committedProfile.preferredHall.trim() || null,
        room_type: committedProfile.roomType.trim() || null,
        bio: committedProfile.bio.trim(),
        role,
        ...(hasValidStudentId
          ? { student_id: committedProfile.studentId.trim() }
          : {}),
      };

      const { error } = await supabase
        .from("student_profiles")
        .upsert(upsertPayload);

      if (error) {
        return { ok: false, error: error.message };
      }

      setProfile({
        ...committedProfile,
        name: committedProfile.name.trim(),
        email: committedProfile.email.trim(),
        department: committedProfile.department.trim(),
        bio: committedProfile.bio.trim(),
        initials: computeInitials(committedProfile.name.trim()),
      });

      if (markSubmitted) {
        const { error: metaError } = await supabase.auth.updateUser({
          data: { profile_submitted: true },
        });
        if (metaError) {
          return { ok: false, error: metaError.message };
        }
        setProfileSubmitted(true);
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Unexpected error saving profile to Supabase.",
      };
    } finally {
      setIsSaving(false);
    }
  };

  const saveProfileChanges = async (draftPatch?: Partial<StudentProfile>) => {
    return persistProfileToSupabase(false, draftPatch);
  };

  const submitProfile = async (draftPatch?: Partial<StudentProfile>) => {
    return persistProfileToSupabase(true, draftPatch);
  };

  const unlockProfileForEdit = async () => {
    setProfileSubmitted(false);
    if (!userId) return;
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.updateUser({
        data: { profile_submitted: false },
      });
    }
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
  ): Promise<{ ok: boolean; message: string }> => {
    setQuestionnaire(next);
    syncSummaryFromQuestionnaire(next);

    if (!userId) {
      const msg = "Sign in to save your preferences to Supabase.";
      setLastSyncMessage(msg);
      return { ok: false, message: msg };
    }

    const supabase = createClient();
    if (!supabase) {
      const msg = "Supabase client not configured in .env.local.";
      setLastSyncMessage(msg);
      return { ok: false, message: msg };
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
        const msg = `Supabase save failed: ${error.message}`;
        setLastSyncMessage(msg);
        return { ok: false, message: msg };
      }

      setQuestionnaireStatus(recordKind);
      const msg =
        recordKind === "draft"
          ? "Saved to Supabase database"
          : "Submitted to Supabase database";
      setLastSyncMessage(msg);
      return { ok: true, message: msg };
    } catch {
      const msg = "Unexpected error while syncing with Supabase.";
      setLastSyncMessage(msg);
      return { ok: false, message: msg };
    } finally {
      setIsSaving(false);
    }
  };

  const saveQuestionnaireDraft = async (next: PreferenceQuestionnaireState) => {
    return persistPreferencesToSupabase("draft", next);
  };

  const submitQuestionnaire = async (next: PreferenceQuestionnaireState) => {
    return persistPreferencesToSupabase("submitted", next);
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
          message: `Sent roommate pairing request to ${candidate.name}.`,
          status: "Pending",
          submittedLabel: "Just now",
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
      ? "Application Submitted (Awaiting Room Allocation)"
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
        isAuthResolved,
        isSaving,
        isLoadingStudents,
        studentsLoadError,
        lastSyncMessage,
        signOut,
        refreshRealStudents: fetchRealStudentCohort,
        profile,
        profileSubmitted,
        updateProfile,
        saveProfileChanges,
        submitProfile,
        unlockProfileForEdit,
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
