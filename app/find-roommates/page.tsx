import type { Metadata } from "next";
import { FindRoommatesView } from "@/components/portal/FindRoommatesView";

export const metadata: Metadata = {
  title: "Find Roommates | RoomSync Portal",
  description:
    "Search and filter compatible university hostel roommates in the RoomSync portal.",
};

export default function FindRoommatesPage() {
  return <FindRoommatesView />;
}
