"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeftRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  DoorOpen,
  Download,
  Eye,
  FileSpreadsheet,
  HeartHandshake,
  Home,
  Loader2,
  Lock,
  Mail,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePortal } from "@/components/portal/PortalContext";
import { createClient } from "@/lib/supabase/client";
import {
  type AllocatedRoom,
  type AllocationStudent,
  recalculateAllocatedRoom,
} from "@/lib/matching/compatibilityEngine";

const HALL_FILTERS = [
  "All Halls",
  "Lavender Crest Hall (Block B)",
  "Violet Courtyard (Block A)",
  "Orchid North Wing (Block C)",
] as const;

const STAFF_DIRECTORY = [
  {
    initials: "DR",
    name: "Dr. Nandini Rao",
    role: "Chief Residence Warden",
    office: "Housing Administration · Room 102",
    hours: "Mon–Fri · 9:30 AM – 5:00 PM",
    email: "warden.housing@university.edu",
  },
  {
    initials: "AK",
    name: "Arjun Krishnan",
    role: "Block B & A Residence Coordinator",
    office: "Lavender Crest Desk · Ground Floor",
    hours: "Mon–Sat · 10:00 AM – 6:30 PM",
    email: "blockb.support@university.edu",
  },
  {
    initials: "PS",
    name: "Priya Sen",
    role: "Student Roommate Mediation Advisor",
    office: "Student Wellness Wing · Block C",
    hours: "Mon–Fri · 11:00 AM – 4:30 PM",
    email: "reslife.advisor@university.edu",
  },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export function StaffView() {
  const router = useRouter();
  const {
    allStudentsForAllocation,
    runRoomAllocation,
    userId,
    isLoadingStudents,
    studentsLoadError,
    refreshRealStudents,
  } = usePortal();

  const [authGate, setAuthGate] = useState<
    "loading" | "authorized" | "unauthenticated" | "denied"
  >("loading");
  const isWarden = authGate === "authorized";

  const [hallFilter, setHallFilter] = useState<string>("All Halls");
  const [allocatedRooms, setAllocatedRooms] = useState<AllocatedRoom[] | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [blockFilter, setBlockFilter] = useState<
    "All Blocks" | "Block A" | "Block B" | "Block C"
  >("All Blocks");
  const [acFilter, setAcFilter] = useState<"All" | "AC" | "Non-AC">("All");
  const [compatFilter, setCompatFilter] = useState<"All" | "Needs Review">(
    "All"
  );
  const [selectedStudent, setSelectedStudent] = useState<{
    member: AllocationStudent;
    assignedRoomNumber: string;
    assignedAcType: string;
  } | null>(null);
  const [swapSource, setSwapSource] = useState<{
    roomNumber: string;
    member: AllocationStudent;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [issuedDate, setIssuedDate] = useState<string>("");

  useEffect(() => {
    let active = true;

    const verifyWardenAccess = async () => {
      try {
        const supabase = createClient();
        if (!supabase) {
          if (!active) return;
          setAuthGate("unauthenticated");
          router.replace("/login");
          return;
        }

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (userError || !user) {
          setAuthGate("unauthenticated");
          router.replace("/login");
          return;
        }

        const { data: profileRow, error: profileError } = await supabase
          .from("student_profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle<{ role?: string | null }>();

        if (!active) return;

        if (profileError || !profileRow || profileRow.role !== "warden") {
          setAuthGate("denied");
          router.replace("/");
          return;
        }

        setAuthGate("authorized");
        void refreshRealStudents();
      } catch {
        if (!active) return;
        setAuthGate("denied");
        router.replace("/");
      }
    };

    void verifyWardenAccess();
    return () => {
      active = false;
    };
  }, [refreshRealStudents, router]);

  useEffect(() => {
    const updateIssuedDate = () => {
      setIssuedDate(
        new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      );
    };
    const frameId = window.requestAnimationFrame(updateIssuedDate);
    window.addEventListener("beforeprint", updateIssuedDate);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("beforeprint", updateIssuedDate);
    };
  }, []);

  useEffect(() => {
    if (!selectedStudent) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedStudent(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedStudent]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const eligibleCount =
    hallFilter === "All Halls"
      ? allStudentsForAllocation.length
      : allStudentsForAllocation.filter((s) => s.preferredHall === hallFilter)
          .length;

  const handleGenerateRooms = () => {
    setIsGenerating(true);
    setSwapSource(null);

    if (eligibleCount === 0) {
      setAllocatedRooms([]);
      setSyncToast({
        type: "error",
        message:
          "No real student profiles found yet in Supabase public.student_profiles (role = 'student').",
      });
      setTimeout(() => setIsGenerating(false), 180);
      return;
    }

    const rooms = runRoomAllocation(hallFilter);
    setAllocatedRooms(rooms);
    const quadCount = rooms.filter(
      (r) => r.status !== "Waiting Pool (Partial)"
    ).length;
    const waitCount = rooms.length - quadCount;
    const studentCount = rooms.reduce((sum, r) => sum + r.members.length, 0);
    setSyncToast({
      type: quadCount === 0 ? "info" : "success",
      message:
        quadCount === 0
          ? `Need at least 4 student profiles to form a full Quad room. Placed ${studentCount} real student(s) into ${waitCount} Waiting Pool (Partial) group.`
          : `Generated ${quadCount} Quad Sharing room(s)${
              waitCount > 0 ? ` and ${waitCount} Waiting Pool group(s)` : ""
            } across ${studentCount} real student(s) (${hallFilter}).`,
    });
    setTimeout(() => setIsGenerating(false), 180);
  };

  const handleSwapStudent = (
    targetRoomNumber: string,
    targetMember: AllocationStudent
  ) => {
    if (!swapSource) {
      setSwapSource({ roomNumber: targetRoomNumber, member: targetMember });
      return;
    }

    if (swapSource.member.id === targetMember.id) {
      setSwapSource(null);
      return;
    }

    if (swapSource.roomNumber === targetRoomNumber) {
      return;
    }

    const sourceRoomNumber = swapSource.roomNumber;
    const sourceMember = swapSource.member;

    setAllocatedRooms((prev) => {
      if (!prev) return prev;
      return prev.map((room) => {
        if (room.roomNumber === sourceRoomNumber) {
          const updatedMembers = room.members.map((m) =>
            m.id === sourceMember.id ? targetMember : m
          );
          return recalculateAllocatedRoom({
            ...room,
            members: updatedMembers,
          });
        }
        if (room.roomNumber === targetRoomNumber) {
          const updatedMembers = room.members.map((m) =>
            m.id === targetMember.id ? sourceMember : m
          );
          return recalculateAllocatedRoom({
            ...room,
            members: updatedMembers,
          });
        }
        return room;
      });
    });

    setSwapSource(null);
    setSyncToast({
      type: "success",
      message: `Swapped ${sourceMember.name} ↔ ${targetMember.name}. Click 'Publish & Sync to Google Sheets' to save changes.`,
    });
  };

  const handlePublishAndSync = async () => {
    setIsSyncing(true);
    const roomsToPublish =
      allocatedRooms && allocatedRooms.length > 0
        ? allocatedRooms
        : runRoomAllocation(hallFilter);

    if (!allocatedRooms || allocatedRooms.length === 0) {
      setAllocatedRooms(roomsToPublish);
    }

    if (roomsToPublish.length === 0) {
      setSyncToast({
        type: "error",
        message:
          "No real student profiles found yet — rooms must contain real Supabase students before publishing.",
      });
      setIsSyncing(false);
      return;
    }

    setSyncToast({
      type: "info",
      message: `Publishing ${roomsToPublish.length} room(s) to Supabase and syncing with Google Sheets...`,
    });

    let supabaseErrorMessage: string | null = null;
    const supabase = createClient();

    if (supabase && userId) {
      const allocationRows = roomsToPublish.map((room) => ({
        room_number: room.roomNumber,
        hostel_block: room.hall,
        room_type: room.roomType,
        ac_type: room.acType ?? "AC",
        capacity: room.capacity,
        status:
          room.status === "Waiting Pool (Partial)"
            ? "waiting_pool"
            : "published",
        average_compatibility: room.averageCompatibility,
        matched_traits: room.matchedTraits,
        members: room.members.map((m) => ({
          id: m.id,
          name: m.name,
          student_id: m.studentId,
          department: m.department,
          email: m.email ?? null,
        })),
        allocated_by: userId,
      }));

      const { error: dbError } = await supabase
        .from("room_allocations")
        .upsert(allocationRows, { onConflict: "room_number" });

      if (dbError) {
        supabaseErrorMessage = `Supabase (public.room_allocations): ${dbError.message}`;
      }
    } else if (!userId) {
      supabaseErrorMessage =
        "Not signed in (Supabase save requires an authenticated Hostel Warden account).";
    } else {
      supabaseErrorMessage = "Supabase client is not configured.";
    }

    try {
      const response = await fetch("/api/sync-sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rooms: roomsToPublish }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        syncedCount?: number;
      } | null;

      if (!response.ok || !payload?.ok) {
        const sheetsError =
          payload?.error || `Google Sheets sync failed (${response.status}).`;
        setSyncToast({
          type: "error",
          message: supabaseErrorMessage
            ? `${supabaseErrorMessage} | ${sheetsError}`
            : `Saved ${roomsToPublish.length} room(s) to Supabase, but Google Sheets sync returned an error: ${sheetsError}`,
        });
        return;
      }

      if (supabaseErrorMessage) {
        setSyncToast({
          type: "error",
          message: `Google Sheets synced (${roomsToPublish.length} rooms), but Supabase save skipped/failed: ${supabaseErrorMessage}`,
        });
        return;
      }

      setSyncToast({
        type: "success",
        message: `Published ${roomsToPublish.length} quad room assignment(s) to Supabase public.room_allocations and synced to Google Sheets.`,
      });
    } catch {
      setSyncToast({
        type: "error",
        message: supabaseErrorMessage
          ? `${supabaseErrorMessage} | Network error calling /api/sync-sheets.`
          : "Saved to Supabase, but failed to call /api/sync-sheets.",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDownloadCsv = () => {
    const roomsToExport =
      allocatedRooms && allocatedRooms.length > 0
        ? allocatedRooms
        : runRoomAllocation(hallFilter);

    if (!allocatedRooms || allocatedRooms.length === 0) {
      setAllocatedRooms(roomsToExport);
    }

    if (roomsToExport.length === 0) {
      setSyncToast({
        type: "error",
        message: "No allocated rooms available to export.",
      });
      return;
    }

    const headers = [
      "Room Number",
      "Hostel Block",
      "AC Type",
      "Student Name",
      "Student ID",
      "Department",
      "Compatibility (%)",
    ];

    const rows: string[] = [headers.map(escapeCsvCell).join(",")];
    let studentRowCount = 0;

    for (const room of roomsToExport) {
      const acType = room.acType ?? "AC";
      const compat =
        room.members.length < 2 ? "Pending" : `${room.averageCompatibility}`;
      for (const member of room.members) {
        studentRowCount += 1;
        rows.push(
          [
            room.roomNumber,
            room.hall,
            acType,
            member.name,
            member.studentId,
            member.department,
            compat,
          ]
            .map(escapeCsvCell)
            .join(",")
        );
      }
    }

    const blob = new Blob([rows.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "RoomSync_Hostel_Allocation.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSyncToast({
      type: "success",
      message: `Downloaded RoomSync_Hostel_Allocation.csv (${studentRowCount} student rows across ${roomsToExport.length} rooms).`,
    });
  };

  const handlePrintNoticeBoard = () => {
    setIssuedDate(
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    );
    if (!allocatedRooms || allocatedRooms.length === 0) {
      const rooms = runRoomAllocation(hallFilter);
      setAllocatedRooms(rooms);
      setTimeout(() => {
        window.print();
      }, 80);
      return;
    }
    window.print();
  };

  const totalStudentsAllocated = allocatedRooms
    ? allocatedRooms.reduce((sum, room) => sum + room.members.length, 0)
    : 0;
  const fullRoomsCount = allocatedRooms
    ? allocatedRooms.filter((r) => r.status !== "Waiting Pool (Partial)").length
    : 0;
  const waitingPoolCount = allocatedRooms
    ? allocatedRooms.filter((r) => r.status === "Waiting Pool (Partial)").length
    : 0;
  const scoredRooms = allocatedRooms
    ? allocatedRooms.filter((r) => r.members.length >= 2)
    : [];
  const overallAvgCompatibility =
    scoredRooms.length > 0
      ? Math.round(
          scoredRooms.reduce(
            (sum, room) => sum + room.averageCompatibility,
            0
          ) / scoredRooms.length
        )
      : 0;

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    blockFilter !== "All Blocks" ||
    acFilter !== "All" ||
    compatFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setBlockFilter("All Blocks");
    setAcFilter("All");
    setCompatFilter("All");
  };

  const filteredRooms = (allocatedRooms ?? []).filter((room) => {
    if (blockFilter !== "All Blocks") {
      const prefix = blockFilter.replace("Block ", "");
      const matchesBlock =
        room.hall.includes(blockFilter) ||
        room.roomNumber.startsWith(`${prefix}-`);
      if (!matchesBlock) return false;
    }

    if (acFilter !== "All") {
      const roomAc = room.acType ?? "AC";
      if (roomAc !== acFilter) return false;
    }

    if (compatFilter === "Needs Review" && room.averageCompatibility >= 80) {
      return false;
    }

    const q = searchQuery.trim().toLowerCase();
    if (q.length > 0) {
      const matchesRoomNumber = room.roomNumber.toLowerCase().includes(q);
      const matchesMember = room.members.some(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.studentId.toLowerCase().includes(q) ||
          m.department.toLowerCase().includes(q)
      );
      if (!matchesRoomNumber && !matchesMember) return false;
    }

    return true;
  });

  if (authGate === "loading" || authGate === "unauthenticated") {
    return (
      <PortalShell
        title="Warden Console"
        subtitle="Verifying Hostel Warden authorization..."
      >
        <div className="flex items-center justify-center rounded-xl border border-purple-200/80 bg-white p-10 text-sm font-medium text-purple-900 shadow-xs">
          <Loader2 className="mr-2.5 h-4 w-4 animate-spin text-purple-700" />
          <span>
            {authGate === "unauthenticated"
              ? "Redirecting to Sign-In..."
              : "Verifying Warden authorization..."}
          </span>
        </div>
      </PortalShell>
    );
  }

  if (authGate === "denied") {
    return (
      <PortalShell
        title="Access Denied"
        subtitle="Restricted Hostel Warden Console"
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-700">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-950">
            Access Denied: Warden Only
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            This route is restricted to verified Hostel Wardens. Student
            accounts cannot access room allocation controls.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-xl bg-purple-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-purple-800"
          >
            Back to Student Dashboard
          </Link>
        </div>
      </PortalShell>
    );
  }

  return (
    <PortalShell
      title="Residence & Housing Staff"
      subtitle="Warden 4-member room clustering (Quad Sharing) powered by Weighted Cosine Similarity with Supabase & Google Sheets publishing."
    >
      <div className="space-y-4">
        {/* 4-Member Room Clustering & Compatibility Engine Panel */}
        <section
          aria-label="4-Member Room Clustering and Compatibility Engine"
          className="rounded-xl border border-purple-200/80 bg-white p-4 shadow-xs sm:p-5 print:border-none print:p-0 print:shadow-none"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-purple-100 pb-3.5 xl:flex-row xl:items-center print:hidden">
            <div className="flex items-start gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                <Cpu className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-slate-950">
                    4-Member Room Clustering (Quad Sharing)
                  </h2>
                  <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-800 ring-1 ring-purple-200/70">
                    Weighted Cosine Similarity
                  </span>
                  {isWarden ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
                      <ShieldCheck className="h-3 w-3" />
                      Warden Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-200/80">
                      <Lock className="h-3 w-3" />
                      Warden Only
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">
                  Groups {eligibleCount} eligible student(s) by preferred hostel
                  block and AC/Non-AC preference into exact 4-member Quad Sharing
                  rooms. Any remainder below 4 is flagged as Waiting Pool
                  (Partial).
                </p>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <select
                aria-label="Filter allocation by hostel hall"
                value={hallFilter}
                onChange={(e) => {
                  const nextHall = e.target.value;
                  setHallFilter(nextHall);
                  setSwapSource(null);
                  setSyncToast(null);
                  if (allocatedRooms !== null) {
                    setAllocatedRooms(runRoomAllocation(nextHall));
                  }
                }}
                className="min-h-[38px] cursor-pointer rounded-lg border border-purple-200 bg-[#faf8ff] px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
              >
                {HALL_FILTERS.map((hall) => (
                  <option key={hall} value={hall}>
                    {hall}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleGenerateRooms}
                className="relative z-10 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-purple-800 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:from-purple-800 hover:to-violet-900"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                <span>
                  {isGenerating
                    ? "Generating Rooms..."
                    : "Generate 4-Member Rooms"}
                </span>
              </button>

              <button
                type="button"
                disabled={isSyncing}
                onClick={handlePublishAndSync}
                className="relative z-10 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-100 disabled:cursor-wait disabled:opacity-70"
              >
                {isSyncing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-purple-700" />
                ) : (
                  <FileSpreadsheet className="h-3.5 w-3.5 text-purple-700" />
                )}
                <span>
                  {isSyncing
                    ? "Publishing & Syncing..."
                    : "Publish & Sync to Google Sheets"}
                </span>
              </button>

                <button
                type="button"
                disabled={isLoadingStudents}
                onClick={() => void refreshRealStudents()}
                className="relative z-10 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50 disabled:opacity-60"
              >
                <RotateCcw
                  className={`h-3.5 w-3.5 text-purple-700 ${
                    isLoadingStudents ? "animate-spin" : ""
                  }`}
                />
                <span>Refresh Students</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="relative z-10 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
              >
                <Download className="h-3.5 w-3.5 text-purple-700" />
                <span>Download CSV</span>
              </button>

              <button
                type="button"
                onClick={handlePrintNoticeBoard}
                className="relative z-10 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
              >
                <Printer className="h-3.5 w-3.5 text-purple-700" />
                <span>Print Notice Board</span>
              </button>
            </div>
          </div>

          {/* Printable Notice Board Header */}
          <div className="hidden border-b-2 border-purple-800 pb-3 print:mb-4 print:block">
            <h1 className="font-display text-lg font-bold text-slate-950">
              RoomSync — Official Hostel Room Allocation Notice Board
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-700">
              <span>
                Issued Date:{" "}
                <strong className="font-semibold">
                  {issuedDate || "Today"}
                </strong>
              </span>
              <span>
                Total Rooms:{" "}
                <strong className="font-semibold">
                  {allocatedRooms ? allocatedRooms.length : 0}
                </strong>
              </span>
              <span>
                Total Students:{" "}
                <strong className="font-semibold">
                  {totalStudentsAllocated}
                </strong>
              </span>
            </div>
          </div>

          {/* Real Supabase Student Count / Empty-State Notice */}
          {studentsLoadError ? (
            <div
              role="alert"
              className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-950 print:hidden"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p>
                Failed to fetch real students from Supabase{" "}
                <code>public.student_profiles</code>: {studentsLoadError}
              </p>
            </div>
          ) : !isLoadingStudents && eligibleCount === 0 ? (
            <div
              role="status"
              className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-purple-200 bg-[#faf8ff] p-3 text-xs text-slate-800 print:hidden"
            >
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
              <div>
                <p className="font-bold text-slate-950">
                  No real student profiles found yet
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Register student accounts in Supabase{" "}
                  <code>public.student_profiles</code> (with{" "}
                  <code>role = &apos;student&apos;</code>) to run Quad room
                  allocation.
                </p>
              </div>
            </div>
          ) : (
            !isLoadingStudents &&
            eligibleCount > 0 &&
            eligibleCount < 4 && (
              <div
                role="status"
                className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 p-3 text-xs text-amber-950 print:hidden"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div>
                  <p className="font-bold">
                    Need at least 4 student profiles to form a full Quad room
                  </p>
                  <p className="mt-0.5 text-[11px] text-amber-900">
                    Found {eligibleCount} real student profile(s) in{" "}
                    {hallFilter}. Generating now will place them into a Waiting
                    Pool (Partial) group until 4 students are available.
                  </p>
                </div>
              </div>
            )
          )}

          {/* Live Status / Sync Alert Banner */}
          {syncToast && (
            <div
              role={syncToast.type === "error" ? "alert" : "status"}
              className={`mt-3.5 flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-snug print:hidden ${
                syncToast.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : syncToast.type === "info"
                    ? "border-purple-200 bg-purple-50 text-purple-950"
                    : "border-red-200 bg-red-50 text-red-950"
              }`}
            >
              {syncToast.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : syncToast.type === "info" ? (
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              )}
              <p>{syncToast.message}</p>
            </div>
          )}

          {allocatedRooms === null || allocatedRooms.length === 0 ? (
            <div className="mt-3.5 rounded-xl border border-dashed border-purple-200 bg-[#faf8ff] p-5 text-center">
              <DoorOpen className="mx-auto h-7 w-7 text-purple-600" />
              <p className="mt-2 font-display text-xs font-bold text-slate-950 sm:text-sm">
                {eligibleCount === 0
                  ? "No real student profiles found yet"
                  : eligibleCount < 4
                    ? "Need at least 4 student profiles to form a full Quad room"
                    : "Ready to Generate 4-Member Quad Room Assignments"}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {eligibleCount === 0 ? (
                  <>
                    Once students register in Supabase{" "}
                    <code>public.student_profiles</code> (role =
                    &apos;student&apos;), click{" "}
                    <span className="font-semibold text-purple-900">
                      Refresh Students
                    </span>{" "}
                    and generate rooms.
                  </>
                ) : (
                  <>
                    Select a hostel block and click{" "}
                    <span className="font-semibold text-purple-900">
                      Generate 4-Member Rooms
                    </span>{" "}
                    to cluster {eligibleCount} real student(s) into Quad Sharing
                    rooms.
                  </>
                )}
              </p>
            </div>
          ) : (
            <div className="mt-3.5 space-y-3.5">
              {/* Summary Metrics */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 print:hidden">
                <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <Users className="h-3.5 w-3.5 text-purple-700" />
                    <span>Total Students Clustered</span>
                  </div>
                  <p className="mt-1 font-display text-xl font-bold text-purple-950">
                    {totalStudentsAllocated}
                  </p>
                </div>

                <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <DoorOpen className="h-3.5 w-3.5 text-purple-700" />
                    <span>Quad Rooms Assigned</span>
                  </div>
                  <p className="mt-1 font-display text-xl font-bold text-purple-950">
                    {fullRoomsCount}
                    {waitingPoolCount > 0 && (
                      <span className="ml-1.5 text-xs font-semibold text-amber-700">
                        (+{waitingPoolCount} Waiting Pool)
                      </span>
                    )}
                  </p>
                </div>

                <div className="rounded-lg border border-purple-100 bg-[#faf8ff] p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-purple-700" />
                    <span>Average Compatibility %</span>
                  </div>
                  <p className="mt-1 font-display text-xl font-bold text-purple-950">
                    {overallAvgCompatibility}%
                  </p>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="rounded-xl border border-purple-200/75 bg-[#faf8ff] p-3.5 print:hidden">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="relative flex-1 lg:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      aria-label="Search allocated rooms"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by student name, roll ID, dept, or room #..."
                      className="w-full rounded-lg border border-purple-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-bold text-purple-900">
                      Showing {filteredRooms.length} of {allocatedRooms.length}{" "}
                      rooms
                    </span>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-purple-900 transition-colors hover:bg-purple-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Clear Filters</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-purple-100 pt-2.5">
                  {/* Hostel Block Quick Pills */}
                  <div
                    role="group"
                    aria-label="Filter by hostel block"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {(
                      ["All Blocks", "Block A", "Block B", "Block C"] as const
                    ).map((block) => (
                      <button
                        key={block}
                        type="button"
                        onClick={() => setBlockFilter(block)}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          blockFilter === block
                            ? "bg-purple-700 text-white"
                            : "bg-white text-slate-700 ring-1 ring-purple-200/80 hover:bg-purple-50"
                        }`}
                      >
                        {block}
                      </button>
                    ))}
                  </div>

                  <span className="hidden h-4 w-px bg-purple-200 sm:inline-block" />

                  {/* AC Type Quick Pills */}
                  <div
                    role="group"
                    aria-label="Filter by AC type"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {(["All", "AC", "Non-AC"] as const).map((acOpt) => (
                      <button
                        key={acOpt}
                        type="button"
                        onClick={() => setAcFilter(acOpt)}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          acFilter === acOpt
                            ? "bg-purple-700 text-white"
                            : "bg-white text-slate-700 ring-1 ring-purple-200/80 hover:bg-purple-50"
                        }`}
                      >
                        {acOpt === "All" ? "All AC Types" : acOpt}
                      </button>
                    ))}
                  </div>

                  <span className="hidden h-4 w-px bg-purple-200 sm:inline-block" />

                  {/* Compatibility Quick Pills */}
                  <div
                    role="group"
                    aria-label="Filter by compatibility"
                    className="flex flex-wrap items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => setCompatFilter("All")}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        compatFilter === "All"
                          ? "bg-purple-700 text-white"
                          : "bg-white text-slate-700 ring-1 ring-purple-200/80 hover:bg-purple-50"
                      }`}
                    >
                      All Scores
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompatFilter("Needs Review")}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        compatFilter === "Needs Review"
                          ? "bg-amber-600 text-white"
                          : "bg-white text-amber-900 ring-1 ring-amber-200 hover:bg-amber-50"
                      }`}
                    >
                      Needs Review (&lt; 80%)
                    </button>
                  </div>
                </div>
              </div>

              {/* Sticky Manual Swap Banner */}
              {swapSource && (
                <div
                  role="status"
                  className="sticky top-16 z-30 flex flex-col justify-between gap-2.5 rounded-xl border border-purple-400 bg-purple-700 px-4 py-3 text-xs text-white shadow-lg sm:flex-row sm:items-center print:hidden"
                >
                  <div className="flex items-center gap-2">
                    <ArrowLeftRight className="h-4 w-4 shrink-0 text-purple-200" />
                    <p className="font-medium leading-snug">
                      Swapping{" "}
                      <span className="font-bold">{swapSource.member.name}</span>{" "}
                      (Room{" "}
                      <span className="font-mono font-bold">
                        {swapSource.roomNumber}
                      </span>
                      ) — select a second student to swap with, or Cancel.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSwapSource(null)}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-purple-900 transition-colors hover:bg-purple-50"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Full-Width Room Allocation Cards (One Card Per Room) */}
              {filteredRooms.length === 0 ? (
                <div className="rounded-xl border border-dashed border-purple-200 bg-[#faf8ff] p-6 text-center">
                  <Search className="mx-auto h-6 w-6 text-purple-600" />
                  <p className="mt-2 font-display text-sm font-bold text-slate-950">
                    No rooms match your current search or filters
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Try adjusting the search query or clearing active filters.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-purple-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear Filters</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredRooms.map((room) => {
                  const isPartial = room.status === "Waiting Pool (Partial)";
                  const acLabel = room.acType ?? "AC";
                  return (
                    <article
                      key={`${room.hall}-${room.roomNumber}`}
                      className={`break-inside-avoid rounded-xl border p-4 shadow-xs transition-colors print:break-inside-avoid print:shadow-none ${
                        isPartial
                          ? "border-amber-200 bg-amber-50/35"
                          : "border-purple-200/80 bg-white"
                      }`}
                    >
                      {/* Room Card Header */}
                      <div className="flex flex-col justify-between gap-3 border-b border-purple-100 pb-3 lg:flex-row lg:items-center">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-white shadow-xs ${
                              isPartial ? "bg-amber-600" : "bg-purple-700"
                            }`}
                          >
                            {room.roomNumber}
                          </span>

                          <h3 className="font-display text-sm font-bold text-slate-950 sm:text-base">
                            {room.hall}
                          </h3>

                          <span
                            className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                              acLabel === "Non-AC"
                                ? "bg-slate-100 text-slate-800 ring-slate-200"
                                : "bg-purple-50 text-purple-900 ring-purple-200/80"
                            }`}
                          >
                            {acLabel} · {isPartial ? "Partial Group" : "Quad Sharing"}
                          </span>

                          <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-[#faf8ff] px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-purple-100">
                            {room.members.length}/{room.capacity} Beds Filled
                          </span>

                          {isPartial && (
                            <span className="inline-flex shrink-0 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                              Waiting Pool (Partial)
                            </span>
                          )}
                        </div>

                        {/* Overall Compatibility Progress Bar */}
                        <div className="flex items-center gap-3 lg:min-w-[220px] lg:justify-end">
                          {room.members.length < 2 ? (
                            <span className="text-xs font-semibold text-amber-800">
                              Awaiting Roommates
                            </span>
                          ) : (
                            <div className="w-full max-w-[220px]">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-slate-500">
                                  Overall Compatibility
                                </span>
                                <span className="font-bold text-purple-900">
                                  {room.averageCompatibility}%
                                </span>
                              </div>
                              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-purple-100">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-800 transition-all duration-300"
                                  style={{
                                    width: `${room.averageCompatibility}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Roommates Grid (4 Spacious Mini-Cards) */}
                      <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {room.members.map((member) => {
                          const isSelectedForSwap =
                            swapSource?.member.id === member.id;
                          const isSameRoomAsSource =
                            Boolean(swapSource) &&
                            swapSource?.roomNumber === room.roomNumber &&
                            !isSelectedForSwap;
                          const isSwapTarget =
                            Boolean(swapSource) &&
                            swapSource?.roomNumber !== room.roomNumber;

                          return (
                            <div
                              key={member.id}
                              className={`flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                                isSelectedForSwap
                                  ? "border-purple-600 bg-purple-50/80 ring-2 ring-purple-500/40"
                                  : "border-purple-200/75 bg-[#faf8ff] hover:border-purple-300 hover:bg-white"
                              }`}
                            >
                              <div>
                                {isSelectedForSwap && (
                                  <span className="mb-2 inline-flex rounded-full bg-purple-700 px-2 py-0.5 text-[10px] font-bold text-white print:hidden">
                                    Selected for Swap
                                  </span>
                                )}
                                <div className="flex items-start gap-2.5">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-700 text-xs font-bold text-white">
                                    {getInitials(member.name)}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-bold leading-snug text-slate-950">
                                      {member.name}
                                    </p>
                                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-purple-800">
                                      {member.studentId}
                                    </p>
                                  </div>
                                </div>

                                <p className="mt-2 text-xs leading-snug text-slate-600">
                                  {member.department}
                                </p>
                              </div>

                              <div className="mt-3 grid grid-cols-2 gap-1.5 print:hidden">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedStudent({
                                      member,
                                      assignedRoomNumber: room.roomNumber,
                                      assignedAcType: acLabel,
                                    })
                                  }
                                  className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-purple-900 transition-colors hover:border-purple-300 hover:bg-purple-50"
                                >
                                  <Eye className="h-3.5 w-3.5 text-purple-700" />
                                  <span>View Details</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isSameRoomAsSource}
                                  onClick={() =>
                                    handleSwapStudent(room.roomNumber, member)
                                  }
                                  className={`inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                    isSelectedForSwap
                                      ? "cursor-pointer bg-purple-700 text-white hover:bg-purple-800"
                                      : isSameRoomAsSource
                                        ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400"
                                        : isSwapTarget
                                          ? "cursor-pointer border border-purple-600 bg-purple-100 text-purple-950 hover:bg-purple-200"
                                          : "cursor-pointer border border-purple-200 bg-white text-purple-900 hover:border-purple-300 hover:bg-purple-50"
                                  }`}
                                >
                                  <ArrowLeftRight className="h-3.5 w-3.5" />
                                  <span>
                                    {isSelectedForSwap
                                      ? "Cancel"
                                      : isSameRoomAsSource
                                        ? "Same Room"
                                        : isSwapTarget
                                          ? "Swap Here"
                                          : "Swap"}
                                  </span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Room Alignment Factors Footer */}
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-purple-100 pt-3">
                        <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Alignment Factors:
                        </span>
                        {room.matchedTraits.map((trait) => (
                          <span
                            key={trait}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${
                              trait === "Waiting Pool (Partial)"
                                ? "bg-amber-50 text-amber-900 ring-amber-200"
                                : "bg-purple-50 text-purple-800 ring-purple-100"
                            }`}
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Student Full Details Modal */}
        {selectedStudent && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-details-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
            onClick={() => setSelectedStudent(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-purple-200 bg-white p-5 shadow-2xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-purple-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-sm font-bold text-white">
                    {getInitials(selectedStudent.member.name)}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        id="student-details-modal-title"
                        className="font-display text-lg font-bold text-slate-950"
                      >
                        {selectedStudent.member.name}
                      </h3>
                      <span className="inline-flex shrink-0 whitespace-nowrap rounded-md bg-purple-700 px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {selectedStudent.assignedRoomNumber}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {selectedStudent.member.studentId} ·{" "}
                      {selectedStudent.member.department}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  aria-label="Close student details modal"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-purple-200 bg-[#faf8ff] text-slate-600 transition-colors hover:bg-purple-50 hover:text-purple-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body: All Submitted Student & Preference Details */}
              <div className="mt-4 space-y-4 text-xs">
                {/* Profile Summary */}
                <div className="rounded-xl border border-purple-100 bg-[#faf8ff] p-3.5">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-800">
                    <User className="h-3.5 w-3.5" />
                    <span>Student Profile &amp; Accommodation</span>
                  </div>
                  <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] text-slate-500">Full Name</dt>
                      <dd className="font-semibold text-slate-900">
                        {selectedStudent.member.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Student ID</dt>
                      <dd className="font-mono font-semibold text-slate-900">
                        {selectedStudent.member.studentId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">Department</dt>
                      <dd className="font-semibold text-slate-900">
                        {selectedStudent.member.department}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-slate-500">
                        Preferred Hostel Block
                      </dt>
                      <dd className="font-semibold text-slate-900">
                        {selectedStudent.member.preferredHall}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] text-slate-500">
                        Room Type / AC Preference
                      </dt>
                      <dd className="font-semibold text-slate-900">
                        {selectedStudent.member.roomType} ·{" "}
                        {selectedStudent.member.acPreference ||
                          selectedStudent.assignedAcType}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Daily Lifestyle & Study Habits */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-purple-100 bg-white p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-800">
                      <Sun className="h-3.5 w-3.5" />
                      <span>Daily Lifestyle</span>
                    </div>
                    <dl className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Wake-up Time</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.daily_lifestyle
                            ?.wakeUpTime || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Sleeping Time</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.daily_lifestyle
                            ?.sleepingTime || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Chronotype</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.daily_lifestyle
                            ?.chronotype || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Daily Routine</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.daily_lifestyle
                            ?.dailyRoutine || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Alarm Usage</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.daily_lifestyle
                            ?.morningAlarmUsage || "Not specified"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-xl border border-purple-100 bg-white p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-800">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Study Habits</span>
                    </div>
                    <dl className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Preferred Study Time</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.study_habits
                            ?.preferredStudyTime || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Environment</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.study_habits
                            ?.studyEnvironment || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Location</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.study_habits
                            ?.studyLocation || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Headphones</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.study_habits
                            ?.headphoneUsage || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Collaboration</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.study_habits
                            ?.studyCollaboration || "Not specified"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Room Environment & Social Preferences */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-purple-100 bg-white p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-800">
                      <Home className="h-3.5 w-3.5" />
                      <span>Room Environment</span>
                    </div>
                    <dl className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Room Vibe</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.room_environment
                            ?.roomVibe || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Cleanliness</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.room_environment
                            ?.cleanlinessHabits || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Organization</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.room_environment
                            ?.roomOrganization || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Sleeping Light</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.room_environment
                            ?.sleepingLight || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Cooling</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.room_environment
                            ?.coolingPreference || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Sharing Items</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.room_environment
                            ?.sharingCommonItems || "Not specified"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-xl border border-purple-100 bg-white p-3.5">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-800">
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>Social Preferences</span>
                    </div>
                    <dl className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Personality</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.social_preferences
                            ?.personalityPreference || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Interaction Level</dt>
                        <dd className="font-semibold text-slate-900">
                          {selectedStudent.member.mlData.social_preferences
                            ?.socialInteraction || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Personal Space</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.social_preferences
                            ?.personalSpace || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Visitor Comfort</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.social_preferences
                            ?.visitorComfort || "Not specified"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-slate-500">Conflict Resolution</dt>
                        <dd className="text-right font-semibold text-slate-900">
                          {selectedStudent.member.mlData.social_preferences
                            ?.conflictResolution || "Not specified"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="mt-5 flex justify-end border-t border-purple-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="cursor-pointer rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Existing Staff Directory Section */}
        <section
          aria-label="Housing Staff Directory"
          className="print:hidden"
        >
          <div className="mb-3">
            <h2 className="font-display text-base font-bold text-slate-950">
              Campus Housing Staff Directory
            </h2>
            <p className="text-xs text-slate-500">
              University housing office contacts and hall coordinators.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {STAFF_DIRECTORY.map((staff) => (
              <article
                key={staff.name}
                className="rounded-xl border border-purple-200/75 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-700 text-xs font-bold text-white">
                    {staff.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-bold text-slate-950">
                      {staff.name}
                    </h3>
                    <p className="truncate text-xs font-semibold text-purple-800">
                      {staff.role}
                    </p>
                  </div>
                </div>

                <dl className="mt-3 space-y-1.5 border-t border-purple-100 pt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                    <span className="truncate">{staff.office}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                    <span>{staff.hours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-purple-700" />
                    <span className="truncate">{staff.email}</span>
                  </div>
                </dl>

                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#faf8ff] px-2.5 py-1.5 text-[11px] font-medium text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-purple-700" />
                  <span>University housing contact</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
