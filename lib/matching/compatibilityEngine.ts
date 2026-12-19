import type {
  DailyLifestylePreferences,
  HostelAccommodationPreferences,
  PreferenceQuestionnaireState,
  RoomEnvironmentPreferences,
  SocialPreferences,
  StudyHabitPreferences,
} from "@/components/portal/preferenceSchema";

export interface StructuredLifestyleML {
  daily_lifestyle?: Partial<DailyLifestylePreferences>;
  study_habits?: Partial<StudyHabitPreferences>;
  room_environment?: Partial<RoomEnvironmentPreferences>;
  social_preferences?: Partial<SocialPreferences>;
}

export interface PairwiseCompatibilityResult {
  score: number;
  matchedTraits: string[];
}

export interface AllocationStudent {
  id: string;
  name: string;
  studentId: string;
  department: string;
  email?: string;
  preferredHall: string;
  roomType: string;
  acPreference?: string;
  mlData: StructuredLifestyleML;
  isCurrentUser?: boolean;
  isRealStudent?: boolean;
}

export interface AllocatedRoom {
  roomNumber: string;
  hall: string;
  roomType: string;
  acType?: string;
  status?: "Allocated" | "Waiting Pool (Partial)";
  capacity: number;
  members: AllocationStudent[];
  averageCompatibility: number;
  matchedTraits: string[];
  compatibilitySummary: string;
}

export function toStructuredLifestyleML(
  questionnaire: PreferenceQuestionnaireState
): StructuredLifestyleML {
  return {
    daily_lifestyle: questionnaire.dailyLifestyle,
    study_habits: questionnaire.studyHabits,
    room_environment: questionnaire.roomEnvironment,
    social_preferences: questionnaire.socialPreferences,
  };
}

function parseTimeToHours(value?: string): number | null {
  if (!value) return null;
  const parts = value.split(":");
  if (parts.length < 2) return null;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours + minutes / 60;
}

/**
 * Encodes a time-of-day circularly into [0, weight] components using shifted
 * sin/cos so cosine similarity stays bounded in [0, 1].
 */
function encodeCircularHour(hour: number | null, weight: number): number[] {
  if (hour === null) {
    return [0.5 * weight, 0.5 * weight];
  }
  const radians = (2 * Math.PI * hour) / 24;
  const sinNorm = (Math.sin(radians) + 1) / 2;
  const cosNorm = (Math.cos(radians) + 1) / 2;
  return [sinNorm * weight, cosNorm * weight];
}

function encodeOneHot(
  value: string | undefined,
  categories: readonly string[],
  weight: number
): number[] {
  if (!value) {
    return categories.map(() => 0);
  }
  return categories.map((cat) => (cat === value ? weight : 0));
}

function encodeOrdinal(
  value: string | undefined,
  orderedCategories: readonly string[],
  weight: number
): number[] {
  const idx = value ? orderedCategories.indexOf(value) : -1;
  if (idx === -1 || orderedCategories.length < 2) {
    return [0.5 * weight, 0.5 * weight];
  }
  const ratio = idx / (orderedCategories.length - 1);
  // Dual-pole encoding [ratio, 1 - ratio] preserves vector magnitude across extremes
  return [ratio * weight, (1 - ratio) * weight];
}

/**
 * Converts structured_lifestyle_ml into a weighted numerical feature vector
 * across all four lifestyle domains.
 */
export function encodeLifestyleVector(mlData: StructuredLifestyleML): number[] {
  const daily = mlData.daily_lifestyle ?? {};
  const study = mlData.study_habits ?? {};
  const room = mlData.room_environment ?? {};
  const social = mlData.social_preferences ?? {};

  return [
    // Section 1: Daily Lifestyle (circular times + categorical/ordinal habits)
    ...encodeCircularHour(parseTimeToHours(daily.wakeUpTime), 1.4),
    ...encodeCircularHour(parseTimeToHours(daily.sleepingTime), 1.6),
    ...encodeOneHot(
      daily.chronotype,
      ["Early bird", "Night owl", "Flexible"],
      1.8
    ),
    ...encodeOrdinal(
      daily.dailyRoutine,
      ["Strictly structured", "Balanced routine", "Flexible / spontaneous"],
      1.2
    ),
    ...encodeOneHot(
      daily.morningAlarmUsage,
      [
        "Single gentle alarm",
        "Multiple snoozes",
        "Vibration / silent alarm",
        "No alarm needed",
      ],
      1.0
    ),

    // Section 2: Study Habits
    ...encodeOneHot(
      study.preferredStudyTime,
      ["Morning", "Afternoon", "Evening", "Late Night"],
      1.3
    ),
    ...encodeOrdinal(
      study.studyEnvironment,
      ["Complete silence", "Low noise", "Music allowed"],
      1.7
    ),
    ...encodeOneHot(study.studyLocation, ["Room", "Library", "Both"], 1.0),
    ...encodeOrdinal(
      study.headphoneUsage,
      [
        "Always uses headphones",
        "Usually uses headphones",
        "Prefers speakers when alone",
      ],
      1.3
    ),
    ...encodeOneHot(
      study.studyCollaboration,
      ["Study alone", "Study with others", "Mix of both"],
      1.0
    ),

    // Section 3: Room Environment
    ...encodeOrdinal(
      room.roomVibe,
      ["Quiet room", "Balanced", "Lively room"],
      1.5
    ),
    ...encodeOrdinal(
      room.cleanlinessHabits,
      ["Very Neat", "Organized", "Relaxed"],
      1.8
    ),
    ...encodeOrdinal(
      room.roomOrganization,
      ["Everything in its place", "Tidy shared areas", "Minimalist / casual"],
      1.3
    ),
    ...encodeOneHot(
      room.sleepingLight,
      ["Lights off", "Dim light", "No preference"],
      1.2
    ),
    ...encodeOneHot(
      room.coolingPreference,
      ["AC preferred", "Ceiling fan preferred", "Moderate / both"],
      1.1
    ),
    ...encodeOrdinal(
      room.sharingCommonItems,
      [
        "Happy to share essentials",
        "Ask before borrowing",
        "Prefer keeping items separate",
      ],
      1.0
    ),

    // Section 4: Social Preferences
    ...encodeOneHot(
      social.personalityPreference,
      ["Introvert", "Extrovert", "Ambivert", "No preference"],
      1.1
    ),
    ...encodeOrdinal(
      social.socialInteraction,
      ["Quiet & Independent", "Moderately Social", "Social & Outgoing"],
      1.4
    ),
    ...encodeOrdinal(
      social.personalSpace,
      ["High personal space", "Moderate boundaries", "Open & communal"],
      1.4
    ),
    ...encodeOrdinal(
      social.visitorComfort,
      [
        "Prefer no room visitors",
        "Occasional daytime visitors (within hostel rules)",
        "Visitors welcome (within hostel rules)",
      ],
      1.3
    ),
    ...encodeOneHot(
      social.conflictResolution,
      [
        "Direct & calm conversation",
        "Written / polite check-in",
        "Mediated with residence advisor if needed",
      ],
      1.0
    ),
  ];
}

function circularHourDiff(a: number | null, b: number | null): number | null {
  if (a === null || b === null) return null;
  const raw = Math.abs(a - b);
  return Math.min(raw, 24 - raw);
}

function extractMatchedTraits(
  userA: StructuredLifestyleML,
  userB: StructuredLifestyleML
): string[] {
  const traits: string[] = [];
  const aDaily = userA.daily_lifestyle ?? {};
  const bDaily = userB.daily_lifestyle ?? {};
  const aStudy = userA.study_habits ?? {};
  const bStudy = userB.study_habits ?? {};
  const aRoom = userA.room_environment ?? {};
  const bRoom = userB.room_environment ?? {};
  const aSocial = userA.social_preferences ?? {};
  const bSocial = userB.social_preferences ?? {};

  const sleepDiff = circularHourDiff(
    parseTimeToHours(aDaily.sleepingTime),
    parseTimeToHours(bDaily.sleepingTime)
  );
  if (
    (sleepDiff !== null && sleepDiff <= 1.25) ||
    (aDaily.chronotype && aDaily.chronotype === bDaily.chronotype)
  ) {
    traits.push("Aligned Sleep Schedule");
  }

  if (
    aStudy.studyEnvironment &&
    aStudy.studyEnvironment === bStudy.studyEnvironment
  ) {
    traits.push(
      aStudy.studyEnvironment === "Complete silence"
        ? "Quiet Study Match"
        : "Aligned Study Noise"
    );
  } else if (
    aStudy.headphoneUsage &&
    aStudy.headphoneUsage === bStudy.headphoneUsage
  ) {
    traits.push("Headphone Etiquette Match");
  }

  if (
    aRoom.cleanlinessHabits &&
    aRoom.cleanlinessHabits === bRoom.cleanlinessHabits
  ) {
    traits.push("Matching Cleanliness");
  }

  if (aRoom.roomVibe && aRoom.roomVibe === bRoom.roomVibe) {
    traits.push("Shared Room Vibe");
  }

  if (
    aRoom.coolingPreference &&
    aRoom.coolingPreference === bRoom.coolingPreference
  ) {
    traits.push("Cooling Preference Match");
  }

  if (
    aSocial.socialInteraction &&
    aSocial.socialInteraction === bSocial.socialInteraction
  ) {
    traits.push("Aligned Social Style");
  }

  if (
    aSocial.personalSpace &&
    aSocial.personalSpace === bSocial.personalSpace
  ) {
    traits.push("Personal Space Sync");
  }

  if (
    aSocial.visitorComfort &&
    aSocial.visitorComfort === bSocial.visitorComfort
  ) {
    traits.push("Shared Visitor Policy");
  }

  if (traits.length === 0) {
    traits.push("Balanced Habit Compatibility");
  }

  return traits.slice(0, 3);
}

/**
 * Computes Weighted Cosine Similarity between two structured_lifestyle_ml profiles
 * and normalizes the compatibility score to a realistic 55–99% range.
 */
export function computePairwiseCompatibility(
  userA: StructuredLifestyleML,
  userB: StructuredLifestyleML
): PairwiseCompatibilityResult {
  const vecA = encodeLifestyleVector(userA);
  const vecB = encodeLifestyleVector(userB);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  const cosine = denominator > 0 ? Math.max(0, Math.min(1, dot / denominator)) : 0.5;

  // Map cosine similarity [0, 1] onto realistic [55, 99] range with slight contrast curve
  const curved = Math.pow(cosine, 1.35);
  const score = Math.max(55, Math.min(99, Math.round(55 + curved * 44)));
  const matchedTraits = extractMatchedTraits(userA, userB);

  return { score, matchedTraits };
}

function normalizeRoomType(roomType: string): {
  label: HostelAccommodationPreferences["roomType"] | string;
  capacity: number;
} {
  const lower = roomType.toLowerCase();
  if (lower.includes("single")) {
    return { label: "Single", capacity: 1 };
  }
  if (lower.includes("triple")) {
    return { label: "Triple", capacity: 3 };
  }
  if (lower.includes("shared") && !lower.includes("twin")) {
    return { label: "Shared", capacity: 3 };
  }
  return { label: "Double", capacity: 2 };
}

function getHallPrefix(hall: string): string {
  const lower = hall.toLowerCase();
  if (lower.includes("block a") || lower.includes("violet")) return "A";
  if (lower.includes("block b") || lower.includes("lavender")) return "B";
  if (lower.includes("block c") || lower.includes("orchid")) return "C";
  return "H";
}

/**
 * Groups students by preferredHall and roomType capacity (Single=1, Double=2,
 * Triple/Shared=3) and assigns rooms using greedy maximum-compatibility pairing.
 */
export function allocateHostelRooms(
  students: AllocationStudent[]
): AllocatedRoom[] {
  const buckets = new Map<
    string,
    {
      hall: string;
      roomTypeLabel: string;
      capacity: number;
      students: AllocationStudent[];
    }
  >();

  for (const student of students) {
    const hall = student.preferredHall || "Lavender Crest Hall (Block B)";
    const { label, capacity } = normalizeRoomType(student.roomType || "Double");
    const key = `${hall}::${label}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.students.push(student);
    } else {
      buckets.set(key, {
        hall,
        roomTypeLabel: label,
        capacity,
        students: [student],
      });
    }
  }

  const hallCounters = new Map<string, number>();
  const nextRoomNumber = (hall: string): string => {
    const prefix = getHallPrefix(hall);
    const nextIdx = (hallCounters.get(prefix) ?? 0) + 1;
    hallCounters.set(prefix, nextIdx);
    return `${prefix}-${100 + nextIdx}`;
  };

  const allocatedRooms: AllocatedRoom[] = [];

  for (const bucket of buckets.values()) {
    const pool = [...bucket.students];

    if (bucket.capacity === 1) {
      for (const student of pool) {
        allocatedRooms.push({
          roomNumber: nextRoomNumber(bucket.hall),
          hall: bucket.hall,
          roomType: bucket.roomTypeLabel,
          capacity: 1,
          members: [student],
          averageCompatibility: 100,
          matchedTraits: ["Single Occupancy"],
          compatibilitySummary: "Single Occupancy · Independent Room",
        });
      }
      continue;
    }

    while (pool.length > 0) {
      const anchor = pool.shift()!;
      const members: AllocationStudent[] = [anchor];

      while (members.length < bucket.capacity && pool.length > 0) {
        let bestIdx = 0;
        let bestAvgScore = -1;

        for (let i = 0; i < pool.length; i += 1) {
          const candidate = pool[i];
          let scoreSum = 0;
          for (const member of members) {
            scoreSum += computePairwiseCompatibility(
              member.mlData,
              candidate.mlData
            ).score;
          }
          const avg = scoreSum / members.length;
          if (avg > bestAvgScore) {
            bestAvgScore = avg;
            bestIdx = i;
          }
        }

        const [chosen] = pool.splice(bestIdx, 1);
        members.push(chosen);
      }

      if (members.length === 1) {
        allocatedRooms.push({
          roomNumber: nextRoomNumber(bucket.hall),
          hall: bucket.hall,
          roomType: bucket.roomTypeLabel,
          capacity: bucket.capacity,
          members,
          averageCompatibility: 100,
          matchedTraits: ["Pending Pair Assignment"],
          compatibilitySummary: `Partial ${bucket.roomTypeLabel} Occupancy (1/${bucket.capacity})`,
        });
        continue;
      }

      // Compute average compatibility and top shared traits across all member pairs
      let totalPairScore = 0;
      let pairCount = 0;
      const traitCounts = new Map<string, number>();

      for (let i = 0; i < members.length; i += 1) {
        for (let j = i + 1; j < members.length; j += 1) {
          const res = computePairwiseCompatibility(
            members[i].mlData,
            members[j].mlData
          );
          totalPairScore += res.score;
          pairCount += 1;
          for (const trait of res.matchedTraits) {
            traitCounts.set(trait, (traitCounts.get(trait) ?? 0) + 1);
          }
        }
      }

      const averageCompatibility = Math.round(totalPairScore / pairCount);
      const sortedTraits = [...traitCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([trait]) => trait)
        .slice(0, 3);

      allocatedRooms.push({
        roomNumber: nextRoomNumber(bucket.hall),
        hall: bucket.hall,
        roomType: bucket.roomTypeLabel,
        capacity: bucket.capacity,
        members,
        averageCompatibility,
        matchedTraits: sortedTraits,
        compatibilitySummary: sortedTraits.join(" · "),
      });
    }
  }

  return allocatedRooms.sort((a, b) =>
    a.roomNumber.localeCompare(b.roomNumber)
  );
}

type ExplicitAcType = "AC" | "Non-AC";

function resolveExplicitAcPreference(
  student: AllocationStudent
): ExplicitAcType | "No preference" {
  const rawAc = student.acPreference?.trim().toLowerCase() ?? "";
  if (rawAc.includes("non-ac") || rawAc.includes("non ac")) return "Non-AC";
  if (rawAc === "ac" || rawAc.includes("ac only")) return "AC";

  const rawRoom = student.roomType?.trim().toLowerCase() ?? "";
  if (rawRoom.includes("non-ac") || rawRoom.includes("non ac")) return "Non-AC";
  if (rawRoom.includes("ac")) return "AC";

  const cooling =
    student.mlData.room_environment?.coolingPreference?.toLowerCase() ?? "";
  if (cooling.includes("fan")) return "Non-AC";
  if (cooling.includes("ac preferred")) return "AC";

  return "No preference";
}

function summarizeGroupCompatibility(members: AllocationStudent[]): {
  averageCompatibility: number;
  sortedTraits: string[];
} {
  if (members.length < 2) {
    return { averageCompatibility: 0, sortedTraits: [] };
  }

  let totalPairScore = 0;
  let pairCount = 0;
  const traitCounts = new Map<string, number>();

  for (let i = 0; i < members.length; i += 1) {
    for (let j = i + 1; j < members.length; j += 1) {
      const res = computePairwiseCompatibility(
        members[i].mlData,
        members[j].mlData
      );
      totalPairScore += res.score;
      pairCount += 1;
      for (const trait of res.matchedTraits) {
        traitCounts.set(trait, (traitCounts.get(trait) ?? 0) + 1);
      }
    }
  }

  const averageCompatibility = Math.round(totalPairScore / pairCount);
  const sortedTraits = [...traitCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([trait]) => trait)
    .slice(0, 3);

  return { averageCompatibility, sortedTraits };
}

/**
 * Recomputes averageCompatibility, matchedTraits, and compatibilitySummary
 * after manual Warden room member swaps.
 */
export function recalculateAllocatedRoom(room: AllocatedRoom): AllocatedRoom {
  const { averageCompatibility, sortedTraits } = summarizeGroupCompatibility(
    room.members
  );
  const isPartial = room.status === "Waiting Pool (Partial)" || room.members.length < 4;

  if (isPartial && room.status === "Waiting Pool (Partial)") {
    const waitTraits =
      sortedTraits.length > 0
        ? ["Waiting Pool (Partial)", ...sortedTraits.slice(0, 2)]
        : [
            "Waiting Pool (Partial)",
            `${Math.max(0, room.capacity - room.members.length)} Bed(s) Needed`,
          ];
    return {
      ...room,
      averageCompatibility,
      matchedTraits: waitTraits,
      compatibilitySummary: `Waiting Pool (Partial) · ${room.members.length}/${room.capacity} assigned`,
    };
  }

  return {
    ...room,
    averageCompatibility,
    matchedTraits: sortedTraits,
    compatibilitySummary: sortedTraits.join(" · "),
  };
}

/**
 * Groups students by (preferredHall, acPreference), routing "No preference"
 * students into compatible available buckets, and clusters them into exact
 * 4-member rooms (Quad Sharing) using greedy Weighted Cosine Similarity.
 * Any remainder (< 4 students) is flagged as "Waiting Pool (Partial)".
 */
export function allocateFourMemberRooms(
  students: AllocationStudent[]
): AllocatedRoom[] {
  const DEFAULT_HALL = "Lavender Crest Hall (Block B)";
  const buckets = new Map<
    string,
    { hall: string; acType: ExplicitAcType; students: AllocationStudent[] }
  >();

  const addToBucket = (
    hall: string,
    acType: ExplicitAcType,
    student: AllocationStudent
  ) => {
    const key = `${hall}::${acType}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.students.push(student);
    } else {
      buckets.set(key, { hall, acType, students: [student] });
    }
  };

  const flexibleAcQueue: Array<{
    hall: string;
    student: AllocationStudent;
  }> = [];
  const flexibleHallQueue: Array<{
    acPref: ExplicitAcType | "No preference";
    student: AllocationStudent;
  }> = [];

  // Deduplicate students so every student is assigned to at most one room
  const seenStudentIds = new Set<string>();

  // Pass 1: Place students with explicit hall + explicit AC/Non-AC preference
  for (const student of students) {
    if (seenStudentIds.has(student.id)) continue;
    seenStudentIds.add(student.id);

    const rawHall = student.preferredHall?.trim();
    const hall =
      !rawHall || rawHall.toLowerCase() === "no preference"
        ? "No preference"
        : rawHall;
    const acPref = resolveExplicitAcPreference(student);

    if (hall !== "No preference" && acPref !== "No preference") {
      addToBucket(hall, acPref, student);
    } else if (hall !== "No preference") {
      flexibleAcQueue.push({ hall, student });
    } else {
      flexibleHallQueue.push({ acPref, student });
    }
  }

  // Pass 2: Route explicit-hall + "No preference" AC students to help complete 4-member buckets
  for (const { hall, student } of flexibleAcQueue) {
    const acBucket = buckets.get(`${hall}::AC`);
    const nonAcBucket = buckets.get(`${hall}::Non-AC`);
    const acRem = acBucket ? acBucket.students.length % 4 : 0;
    const nonAcRem = nonAcBucket ? nonAcBucket.students.length % 4 : 0;

    let chosenAc: ExplicitAcType = "AC";
    if (nonAcRem > 0 && (acRem === 0 || nonAcRem >= acRem)) {
      chosenAc = "Non-AC";
    } else if (!acBucket && nonAcBucket) {
      chosenAc = "Non-AC";
    }

    addToBucket(hall, chosenAc, student);
  }

  // Pass 3: Route "No preference" hall students into partial buckets or default hall
  for (const { acPref, student } of flexibleHallQueue) {
    const candidates = [...buckets.values()].filter(
      (b) => acPref === "No preference" || b.acType === acPref
    );
    const partialBucket = candidates
      .filter((b) => b.students.length % 4 !== 0)
      .sort((a, b) => (b.students.length % 4) - (a.students.length % 4))[0];

    if (partialBucket) {
      addToBucket(partialBucket.hall, partialBucket.acType, student);
    } else {
      addToBucket(
        DEFAULT_HALL,
        acPref === "No preference" ? "AC" : acPref,
        student
      );
    }
  }

  const hallCounters = new Map<string, number>();

  const nextRoomNumber = (hall: string): string => {
    const prefix = getHallPrefix(hall);
    const nextIdx = (hallCounters.get(prefix) ?? 0) + 1;
    hallCounters.set(prefix, nextIdx);
    return `${prefix}-${100 + nextIdx}`;
  };

  const allocatedRooms: AllocatedRoom[] = [];

  for (const bucket of buckets.values()) {
    const pool = [...bucket.students];

    while (pool.length > 0) {
      const anchor = pool.shift()!;
      const members: AllocationStudent[] = [anchor];

      while (members.length < 4 && pool.length > 0) {
        let bestIdx = 0;
        let bestAvgScore = -1;

        for (let i = 0; i < pool.length; i += 1) {
          const candidate = pool[i];
          let scoreSum = 0;
          for (const member of members) {
            scoreSum += computePairwiseCompatibility(
              member.mlData,
              candidate.mlData
            ).score;
          }
          const avg = scoreSum / members.length;
          if (avg > bestAvgScore) {
            bestAvgScore = avg;
            bestIdx = i;
          }
        }

        const [chosen] = pool.splice(bestIdx, 1);
        members.push(chosen);
      }

      const { averageCompatibility, sortedTraits } =
        summarizeGroupCompatibility(members);

      if (members.length === 4) {
        allocatedRooms.push({
          roomNumber: nextRoomNumber(bucket.hall),
          hall: bucket.hall,
          roomType: `Quad Sharing · ${bucket.acType}`,
          acType: bucket.acType,
          status: "Allocated",
          capacity: 4,
          members,
          averageCompatibility,
          matchedTraits: sortedTraits,
          compatibilitySummary: sortedTraits.join(" · "),
        });
      } else {
        const waitTraits =
          sortedTraits.length > 0
            ? ["Waiting Pool (Partial)", ...sortedTraits.slice(0, 2)]
            : ["Waiting Pool (Partial)", `${4 - members.length} Bed(s) Needed`];

        allocatedRooms.push({
          roomNumber: nextRoomNumber(bucket.hall),
          hall: bucket.hall,
          roomType: `Waiting Pool (Partial) · ${bucket.acType}`,
          acType: bucket.acType,
          status: "Waiting Pool (Partial)",
          capacity: 4,
          members,
          averageCompatibility,
          matchedTraits: waitTraits,
          compatibilitySummary: `Waiting Pool (Partial) · ${members.length}/4 assigned`,
        });
      }
    }
  }

  return allocatedRooms.sort((a, b) => {
    const [aBlock = "", aNumRaw = "0"] = a.roomNumber.split("-");
    const [bBlock = "", bNumRaw = "0"] = b.roomNumber.split("-");
    if (aBlock !== bBlock) {
      return aBlock.localeCompare(bBlock);
    }
    const aNum = Number(aNumRaw);
    const bNum = Number(bNumRaw);
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum) && aNum !== bNum) {
      return aNum - bNum;
    }
    return a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true });
  });
}
