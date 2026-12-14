import type { Metadata } from "next";
import { ResidencyView } from "@/components/portal/ResidencyView";

export const metadata: Metadata = {
  title: "Residency | RoomSync Portal",
  description: "University residence halls and hostel block information.",
};

export default function ResidencyPage() {
  return <ResidencyView />;
}
