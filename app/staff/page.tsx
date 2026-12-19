import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { StaffView } from "@/components/portal/StaffView";

export const metadata: Metadata = {
  title: "Warden Console | RoomSync Portal",
  description:
    "Restricted Hostel Warden room allocation console and campus housing staff directory.",
};

async function StaffAuthGate() {
  await connection();

  const supabase = await createClient();
  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("student_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role?: string | null }>();

  if (profileError || !profileRow || profileRow.role !== "warden") {
    redirect("/");
  }

  return <StaffView />;
}

export default function StaffPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f3fb] p-6 text-sm font-medium text-purple-900">
          Verifying Warden authorization...
        </div>
      }
    >
      <StaffAuthGate />
    </Suspense>
  );
}
