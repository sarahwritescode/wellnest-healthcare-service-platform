import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { RequirePatient } from "@/components/auth/require-patient";
import { AppointmentList } from "./appointment-list";

export const metadata: Metadata = { title: "My Appointments | Wellnest" };

export default function AppointmentsPage() {
  return (
    <>
      <PageHeader title="My appointments" className="[&>div]:py-8 md:[&>div]:py-10" />
      <div className="mx-auto max-w-4xl px-5 py-10 md:px-8">
        <Suspense>
          <RequirePatient>
            <AppointmentList />
          </RequirePatient>
        </Suspense>
      </div>
    </>
  );
}
