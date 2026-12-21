import type { Metadata } from "next";
import { DoctorReview } from "./doctor-review";

export const metadata: Metadata = { title: "Review Doctors | Wellnest" };

export default function DoctorsPage() {
  return <DoctorReview />;
}
