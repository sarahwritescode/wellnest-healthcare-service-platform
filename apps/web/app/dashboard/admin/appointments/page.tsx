import type { Metadata } from "next";
import { AllAppointments } from "./all-appointments";

export const metadata: Metadata = { title: "All Appointments | Wellnest" };

export default function AppointmentsPage() {
  return <AllAppointments />;
}
