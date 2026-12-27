import type { Metadata } from "next";
import { DriftExperience } from "@/components/DriftExperience";

export const metadata: Metadata = {
  title: "Cross-Border Drift — Paper Drift",
  description:
    "Catch a random anonymous letter from across the world, explore glowing origins on a minimal world map, and send an echo back.",
};

export default function DriftPage() {
  return <DriftExperience />;
}
