"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Hash,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("1st Year (Freshman)");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSwitchToSignIn, setShowSwitchToSignIn] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setShowSwitchToSignIn(false);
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
          const { data: profileRow, error: profileError } = await supabase
            .from("student_profiles")
            .select("id, role")
            .eq("id", signInData.user.id)
            .maybeSingle<{ id: string; role?: string | null }>();

          if (!profileError && !profileRow) {
            router.push("/complete-profile");
            router.refresh();
            return;
          }

          if (profileRow?.role === "warden") {
            router.push("/staff");
            router.refresh();
            return;
          }
        }

        router.push("/");
        router.refresh();
        return;
      }

      // Public Sign Up: strictly role = "student" only
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();
      const trimmedStudentId = studentId.trim();
      const trimmedDept = department.trim();

      if (
        !trimmedName ||
        !trimmedEmail ||
        !password ||
        !trimmedStudentId ||
        !trimmedDept
      ) {
        setErrorMessage(
          "Please enter your full name, Student ID, department, email address, and password."
        );
        return;
      }

      const { data: existingStudent } = await supabase
        .from("student_profiles")
        .select("id")
        .ilike("student_id", trimmedStudentId)
        .limit(1)
        .maybeSingle();

      if (existingStudent) {
        setErrorMessage(
          "This Student ID is already registered. Please check your roll number or contact campus housing administration."
        );
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: trimmedName,
            role: "student",
            student_id: trimmedStudentId,
            department: trimmedDept,
            academic_year: academicYear,
          },
        },
      });

      const isAlreadyRegisteredEmail =
        (error &&
          (error.message.toLowerCase().includes("already registered") ||
            error.message.toLowerCase().includes("already exists") ||
            error.message.toLowerCase().includes("user_already_exists"))) ||
        (!error &&
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0);

      if (isAlreadyRegisteredEmail) {
        setErrorMessage(
          "This email is already registered. Please switch to Sign In."
        );
        setShowSwitchToSignIn(true);
        return;
      }

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.user) {
        const legacyPayload = {
          id: data.user.id,
          full_name: trimmedName,
          email: trimmedEmail,
          student_id: trimmedStudentId,
          department: trimmedDept,
          academic_year: academicYear,
        };

        const { error: profileError } = await supabase
          .from("student_profiles")
          .upsert({ ...legacyPayload, role: "student" });

        if (profileError && data.session) {
          if (profileError.message.toLowerCase().includes("student_id")) {
            setErrorMessage(
              "This Student ID is already registered. Please check your roll number or contact campus housing administration."
            );
            return;
          }
          if (profileError.message.toLowerCase().includes("role")) {
            const { error: retryError } = await supabase
              .from("student_profiles")
              .upsert(legacyPayload);
            if (retryError) {
              setErrorMessage(
                retryError.message.toLowerCase().includes("student_id")
                  ? "This Student ID is already registered. Please check your roll number or contact campus housing administration."
                  : `Account created, but failed to save profile: ${retryError.message}`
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
        router.push("/");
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
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-purple-200/80 bg-white p-7 shadow-sm sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-800">
              University Housing Portal
            </span>
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-slate-950">
            {mode === "signin"
              ? "University Portal Sign-In"
              : "Create Student Account"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {mode === "signin"
              ? "Sign in with your university email to sync your RoomSync profile and hostel preferences."
              : "Register your university student account to save roommate preferences and view your room allocation."}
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
                setShowSwitchToSignIn(false);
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
                setShowSwitchToSignIn(false);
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
              className="mt-4 flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-900"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p>{errorMessage}</p>
              </div>
              {showSwitchToSignIn && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setErrorMessage(null);
                    setShowSwitchToSignIn(false);
                  }}
                  className="self-start cursor-pointer rounded-lg bg-purple-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-purple-800"
                >
                  Switch to Sign In
                </button>
              )}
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
                      placeholder="Full Name"
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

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
                        required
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
                      required
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="B.Tech Computer Science"
                      className="w-full rounded-xl border border-purple-200 bg-[#faf8ff] py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-purple-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="account-email"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                University Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="account-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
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
                : mode === "signin"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
