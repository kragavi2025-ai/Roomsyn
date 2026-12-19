"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  GraduationCap,
  Hash,
  Info,
  LockKeyhole,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

type PortalRole = "student" | "warden";
type AuthMode = "signin" | "signup";

const WARDEN_BLOCK_OPTIONS = [
  "All Blocks",
  "Lavender Crest Hall (Block B)",
  "Violet Courtyard (Block A)",
  "Orchid North Wing (Block C)",
] as const;

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<PortalRole>("student");
  const [mode, setMode] = useState<AuthMode>("signin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("1st Year (Freshman)");
  const [assignedBlock, setAssignedBlock] = useState<string>("All Blocks");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isWarden = selectedRole === "warden";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMessage(
        "Supabase environment variables are missing. Please check .env.local configuration."
      );
      return;
    }

    setIsLoading(true);
    try {
      if (mode === "signin") {
        const { data: signInData, error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        if (signInData.user) {
          const { data: profileRow } = await supabase
            .from("student_profiles")
            .select("role")
            .eq("id", signInData.user.id)
            .maybeSingle<{ role?: string | null }>();

          const dbRole =
            profileRow?.role ??
            (typeof signInData.user.user_metadata?.role === "string"
              ? signInData.user.user_metadata.role
              : "student");

          if (selectedRole === "warden" && dbRole !== "warden") {
            await supabase.auth.signOut();
            setErrorMessage(
              "This account is registered as a Student. Switch to Student Portal or create a Warden account."
            );
            return;
          }

          if (selectedRole === "warden" && dbRole === "warden") {
            router.push("/staff");
            router.refresh();
            return;
          }
        }

        router.push("/");
        router.refresh();
        return;
      }

      // Create Account (Sign Up)
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();
      const trimmedStudentId = studentId.trim();
      const trimmedDept = department.trim();

      if (!trimmedName || !trimmedEmail || !password) {
        setErrorMessage(
          "Please enter your full name, email address, and password."
        );
        return;
      }

      const userMetadata = isWarden
        ? {
            full_name: trimmedName,
            role: "warden" as const,
            preferred_hall: assignedBlock,
            department: "Hostel Administration",
            academic_year: "Warden",
          }
        : {
            full_name: trimmedName,
            role: "student" as const,
            student_id: trimmedStudentId,
            department: trimmedDept,
            academic_year: academicYear,
          };

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: userMetadata,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.user) {
        const legacyPayload: {
          id: string;
          full_name: string;
          email: string;
          student_id: string | null;
          department: string;
          academic_year: string;
          preferred_hall?: string;
        } = {
          id: data.user.id,
          full_name: trimmedName,
          email: trimmedEmail,
          student_id: isWarden ? null : trimmedStudentId || null,
          department: isWarden ? "Hostel Administration" : trimmedDept,
          academic_year: isWarden ? "Warden" : academicYear,
          ...(isWarden ? { preferred_hall: assignedBlock } : {}),
        };

        const { error: profileError } = await supabase
          .from("student_profiles")
          .upsert({ ...legacyPayload, role: selectedRole });

        if (profileError && data.session) {
          // If student_profiles.role column hasn't been added yet, fallback cleanly without breaking signup
          if (profileError.message.toLowerCase().includes("role")) {
            const { error: retryError } = await supabase
              .from("student_profiles")
              .upsert(legacyPayload);
            if (retryError) {
              setErrorMessage(
                `Account created, but failed to save profile: ${retryError.message}`
              );
              return;
            }
          } else {
            setErrorMessage(
              `Account created, but failed to save profile: ${profileError.message}`
            );
            return;
          }
        }
      }

      if (data.session) {
        router.push(isWarden ? "/staff" : "/");
        router.refresh();
      } else {
        setSuccessMessage(
          "Account created! Please check your email inbox to confirm your account, then sign in."
        );
        setMode("signin");
      }
    } catch {
      setErrorMessage("An unexpected authentication error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f3fb]">
      <header className="relative z-20 border-b border-purple-200/70 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 py-2 text-xs font-semibold text-purple-900 hover:bg-purple-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-purple-200/80 bg-white p-7 shadow-sm sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              {isWarden ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <LockKeyhole className="h-5 w-5" />
              )}
            </div>
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-800">
              {isWarden ? "Hostel Warden Access" : "Student Residence Access"}
            </span>
          </div>

          {/* Portal Role Switcher */}
          <div className="relative z-10 mt-5">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Select Portal Role
            </p>
            <div
              role="tablist"
              aria-label="Portal Role"
              className="grid grid-cols-2 gap-1.5 rounded-xl border border-purple-200/80 bg-[#faf8ff] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedRole === "student"}
                onClick={() => {
                  setSelectedRole("student");
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  selectedRole === "student"
                    ? "bg-purple-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-purple-100/60 hover:text-purple-900"
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Student Portal</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedRole === "warden"}
                onClick={() => {
                  setSelectedRole("warden");
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
                  selectedRole === "warden"
                    ? "bg-purple-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-purple-100/60 hover:text-purple-900"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Hostel Warden</span>
              </button>
            </div>
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-slate-950">
            {isWarden
              ? mode === "signin"
                ? "Hostel Warden Sign-In"
                : "Create Warden Account"
              : mode === "signin"
              ? "University Portal Sign-In"
              : "Create Student Account"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {isWarden
              ? mode === "signin"
                ? "Sign in with your warden credentials to run automated room allocation and oversee hostel blocks."
                : "Register a hostel warden account to access automated room allocation tools."
              : mode === "signin"
              ? "Sign in with your university email to sync your RoomSync profile and hostel preferences."
              : "Register your university housing account to save roommate preferences permanently."}
          </p>

          {/* Sign In / Create Account Toggle */}
          <div
            role="tablist"
            aria-label="Authentication Mode"
            className="relative z-10 mt-5 grid grid-cols-2 rounded-xl bg-purple-50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => {
                setMode("signin");
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`relative z-10 cursor-pointer rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === "signin"
                  ? "bg-white text-purple-900 shadow-xs"
                  : "text-slate-600 hover:bg-white/60 hover:text-purple-800"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => {
                setMode("signup");
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`relative z-10 cursor-pointer rounded-lg py-2 text-xs font-semibold transition-all ${
                mode === "signup"
                  ? "bg-white text-purple-900 shadow-xs"
                  : "text-slate-600 hover:bg-white/60 hover:text-purple-800"
              }`}
            >
              Create Account
            </button>
          </div>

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

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <label
                    htmlFor="account-full-name"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                  >
                    Full Name
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="account-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={
                        isWarden ? "Dr. Nandini Rao" : "Ananya Nair"
                      }
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {isWarden ? (
                  <div>
                    <label
                      htmlFor="assigned-hostel-block"
                      className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                    >
                      Assigned Hostel Block
                    </label>
                    <div className="relative mt-1.5">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="assigned-hostel-block"
                        value={assignedBlock}
                        onChange={(e) => setAssignedBlock(e.target.value)}
                        className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                      >
                        {WARDEN_BLOCK_OPTIONS.map((block) => (
                          <option key={block} value={block}>
                            {block}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="student-id"
                          className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                        >
                          Student ID
                        </label>
                        <div className="relative mt-1.5">
                          <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            id="student-id"
                            type="text"
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            placeholder="RS-2026-0418"
                            className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="academic-year"
                          className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                        >
                          Academic Year
                        </label>
                        <div className="relative mt-1.5">
                          <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <select
                            id="academic-year"
                            value={academicYear}
                            onChange={(e) => setAcademicYear(e.target.value)}
                            className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3 text-sm text-slate-900 focus:border-purple-600 focus:bg-white focus:outline-none"
                          >
                            <option>1st Year (Freshman)</option>
                            <option>2nd Year (Sophomore)</option>
                            <option>3rd Year (Junior)</option>
                            <option>4th Year (Senior)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="student-department"
                        className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
                      >
                        Department
                      </label>
                      <div className="relative mt-1.5">
                        <BookOpen className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="student-department"
                          type="text"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder="B.Tech Computer Science"
                          className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            <div>
              <label
                htmlFor="account-email"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                {isWarden ? "Warden Email" : "University Email"}
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="account-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    isWarden
                      ? "warden@university.edu"
                      : "student@university.edu"
                  }
                  className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="account-password"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Password
              </label>
              <input
                id="account-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-purple-200 bg-[#faf8ff] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full cursor-pointer rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading
                ? mode === "signin"
                  ? "Signing In..."
                  : "Creating Account..."
                : isWarden
                ? mode === "signin"
                  ? "Sign In as Warden"
                  : "Create Warden Account"
                : mode === "signin"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-purple-100 bg-[#faf8ff] p-3 text-[11px] leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-700" />
            <span>
              Want to explore the interface first without creating an account?
            </span>
          </div>

          <div className="mt-3 text-center">
            <Link
              href={isWarden ? "/staff" : "/"}
              className="inline-flex w-full items-center justify-center rounded-xl border border-purple-200 bg-white px-4 py-2.5 text-xs font-semibold text-purple-900 transition-colors hover:bg-purple-50"
            >
              Continue in Demo Preview Mode
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
