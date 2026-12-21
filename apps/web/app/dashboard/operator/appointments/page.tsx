import type { Metadata } from "next";
import { PatientQueue } from "./patient-queue";

export const metadata: Metadata = { title: "Patient Queue | Wellnest" };

export default function QueuePage() {
  return <PatientQueue />;
}
