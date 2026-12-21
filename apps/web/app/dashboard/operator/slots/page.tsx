import type { Metadata } from "next";
import { SlotManager } from "./slot-manager";

export const metadata: Metadata = { title: "My Slots | Wellnest" };

export default function SlotsPage() {
  return <SlotManager />;
}
