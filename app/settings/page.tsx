import type { Metadata } from "next";
import { SettingsView } from "@/components/portal/SettingsView";

export const metadata: Metadata = {
  title: "Settings | RoomSync Portal",
  description: "Student portal visibility and notification settings.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
