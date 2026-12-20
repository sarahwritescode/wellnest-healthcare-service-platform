import type { Metadata } from "next";
import { Suspense } from "react";
import { RequirePatient } from "@/components/auth/require-patient";
import { AppointmentList } from "./appointment-list";

export const metadata: Metadata = { title: "My Appointments | Wellnest" };

export default function AppointmentsPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8">
      <h1 className="mb-8 font-serif text-4xl text-forest">My appointments</h1>
      <Suspense>
        <RequirePatient>
          <AppointmentList />
        </RequirePatient>
      </Suspense>
    </div>
  );
}
