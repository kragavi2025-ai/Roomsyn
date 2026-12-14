import type { Metadata } from "next";
import { PreferencesView } from "@/components/portal/PreferencesView";

export const metadata: Metadata = {
  title: "Roommate Preferences | RoomSync Portal",
  description: "Set your hostel lifestyle preferences in RoomSync.",
};

export default function PreferencesPage() {
  return <PreferencesView />;
}
