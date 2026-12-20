import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RequirePatient } from "@/components/auth/require-patient";
import { ConfirmPayment } from "./confirm-payment";

export const metadata: Metadata = { title: "Payment | Wellnest" };

// Stripe sends the patient here: /payment/success?session_id=cs_test_...
export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/dashboard/patient/appointments");
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <Suspense>
        <RequirePatient>
          <ConfirmPayment sessionId={session_id} />
        </RequirePatient>
      </Suspense>
    </div>
  );
}
