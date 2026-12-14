import type { Metadata } from "next";
import { StaffView } from "@/components/portal/StaffView";

export const metadata: Metadata = {
  title: "Staff Directory | RoomSync Portal",
  description: "University housing office and hostel staff contacts.",
};

export default function StaffPage() {
  return <StaffView />;
}
