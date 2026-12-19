"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Hash,
  Loader2,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

export default function CompleteProfilePage() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState("");

  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("1st Year (Freshman)");

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      const supabase = createClient();
      if (!supabase) {
        router.replace("/login");
        return;
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (userError || !user) {
        router.replace("/login");
        return;
      }

      const { data: existingProfile } = await supabase
        .from("student_profiles")
        .select("id, full_name, student_id, department, academic_year")
        .eq("id", user.id)
        .maybeSingle<{
          id: string;
          full_name: string | null;
          student_id: string | null;
          department: string | null;
          academic_year: string | null;
        }>();

      if (!active) return;

      if (
        existingProfile &&
        existingProfile.full_name?.trim() &&
        existingProfile.student_id?.trim() &&
        existingProfile.department?.trim()
      ) {
        router.replace("/");
        return;
      }

      setUserId(user.id);
      setUserEmail(user.email || "");
      setFullName(
        existingProfile?.full_name?.trim() ||
          (typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : "")
      );
      setStudentId(
        existingProfile?.student_id?.trim() ||
          (typeof user.user_metadata?.student_id === "string"
            ? user.user_metadata.student_id
            : "")
      );
      setDepartment(
        existingProfile?.department?.trim() ||
          (typeof user.user_metadata?.department === "string"
            ? user.user_metadata.department
            : "")
      );
      setAcademicYear(
        existingProfile?.academic_year?.trim() ||
          (typeof user.user_metadata?.academic_year === "string"
            ? user.user_metadata.academic_year
            : "1st Year (Freshman)")
      );
      setIsCheckingAuth(false);
    };

    void loadUser();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = fullName.trim();
    const trimmedStudentId = studentId.trim();
    const trimmedDept = department.trim();

    if (!trimmedName || !trimmedStudentId || !trimmedDept) {
      setErrorMessage(
        "Please fill in your Full Name, Student ID, and Department."
      );
      return;
    }

    const supabase = createClient();
    if (!supabase || !userId) {
      setErrorMessage("Your session expired. Please sign in again.");
      return;
    }

    setIsSaving(true);
    try {
      const { data: duplicateRow } = await supabase
        .from("student_profiles")
        .select("id")
        .ilike("student_id", trimmedStudentId)
        .neq("id", userId)
        .limit(1)
        .maybeSingle();

      if (duplicateRow) {
        setErrorMessage(
          "This Student ID is already registered. Please check your roll number or contact the Hostel Warden."
        );
        return;
      }

      const payload = {
        id: userId,
        full_name: trimmedName,
        email: userEmail,
        student_id: trimmedStudentId,
        department: trimmedDept,
        academic_year: academicYear,
      };

      const { error: upsertError } = await supabase
        .from("student_profiles")
        .upsert({ ...payload, role: "student" });

      if (upsertError) {
        if (upsertError.message.toLowerCase().includes("student_id")) {
          setErrorMessage(
            "This Student ID is already registered. Please check your roll number or contact the Hostel Warden."
          );
          return;
        }
        if (upsertError.message.toLowerCase().includes("role")) {
          const { error: retryError } = await supabase
            .from("student_profiles")
            .upsert(payload);
          if (retryError) {
            setErrorMessage(retryError.message);
            return;
          }
        } else {
          setErrorMessage(upsertError.message);
          return;
        }
      }

      setSuccessMessage("Profile completed! Redirecting to dashboard...");
      router.push("/");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error saving your student profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f3fb]">
      <header className="relative z-20 border-b border-purple-200/70 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-purple-200/80 bg-white p-7 shadow-sm sm:p-8">
          {isCheckingAuth ? (
            <div className="flex items-center justify-center py-8 text-sm font-medium text-purple-900">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-purple-700" />
              <span>Loading your account...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                  <User className="h-5 w-5" />
                </div>
                <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-800">
                  Profile Setup Required
                </span>
              </div>

              <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-slate-950">
                Complete Your Profile
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Your account is signed in ({userEmail}), but your student
                profile record is missing. Add your details below to continue.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <p>{errorMessage}</p>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs leading-relaxed text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p>{successMessage}</p>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="complete-full-name"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Full Name
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="complete-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="complete-student-id"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Student ID / Roll Number
                  </label>
                  <div className="relative mt-1.5">
                    <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="complete-student-id"
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="RS-2026-0418"
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="complete-department"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Department
                  </label>
                  <div className="relative mt-1.5">
                    <BookOpen className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="complete-department"
                      type="text"
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="B.Tech Computer Science"
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="complete-academic-year"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Academic Year
                  </label>
                  <div className="relative mt-1.5">
                    <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select
                      id="complete-academic-year"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                    >
                      <option>1st Year (Freshman)</option>
                      <option>2nd Year (Sophomore)</option>
                      <option>3rd Year (Junior)</option>
                      <option>4th Year (Senior)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full cursor-pointer rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? "Saving Profile..." : "Save & Continue"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
