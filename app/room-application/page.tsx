import type { Metadata } from "next";
import { RoomApplicationView } from "@/components/portal/RoomApplicationView";

export const metadata: Metadata = {
  title: "Room Application | RoomSync Portal",
  description: "University hostel room application status and hall preferences.",
};

export default function RoomApplicationPage() {
  return <RoomApplicationView />;
}
