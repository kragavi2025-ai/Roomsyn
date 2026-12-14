import type { Metadata } from "next";
import { ProfileView } from "@/components/portal/ProfileView";

export const metadata: Metadata = {
  title: "My Profile | RoomSync Portal",
  description: "Student profile and hostel residence information in RoomSync.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
