import type { Metadata } from "next";
import { RequestsView } from "@/components/portal/RequestsView";

export const metadata: Metadata = {
  title: "My Requests | RoomSync Portal",
  description: "Incoming and outgoing roommate pairing requests.",
};

export default function RequestsPage() {
  return <RequestsView />;
}
