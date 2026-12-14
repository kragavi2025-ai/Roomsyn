import type { Metadata } from "next";
import { MatchesView } from "@/components/portal/MatchesView";

export const metadata: Metadata = {
  title: "My Matches | RoomSync Portal",
  description: "Saved roommate matches and roommate group overview.",
};

export default function MatchesPage() {
  return <MatchesView />;
}
