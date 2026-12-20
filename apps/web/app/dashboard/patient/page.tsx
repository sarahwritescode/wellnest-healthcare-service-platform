import { redirect } from "next/navigation";

// The patient overview comes later. Until then "Dashboard" opens the appointments.
export default function PatientDashboard() {
  redirect("/dashboard/patient/appointments");
}
