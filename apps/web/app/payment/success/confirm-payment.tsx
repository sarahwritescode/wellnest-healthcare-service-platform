"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

type Result = { status: "checking" } | { status: "paid"; amount: number } | { status: "refunded" } | { status: "error"; message: string };

export function ConfirmPayment({ sessionId }: { sessionId: string }) {
  const [result, setResult] = useState<Result>({ status: "checking" });

  // Coming back from Stripe is not proof of payment, so the server asks Stripe itself.
  useEffect(() => {
    api<{ payment: { status: string; amount: number } }>("/payments/confirm", { method: "POST", body: { sessionId } })
      .then(({ payment }) =>
        setResult(payment.status === "paid" ? { status: "paid", amount: payment.amount } : { status: "refunded" }),
      )
      .catch((error: Error) => setResult({ status: "error", message: error.message }));
  }, [sessionId]);

  if (result.status === "checking") return <p role="status">Checking your payment...</p>;

  const paid = result.status === "paid";
  const Icon = paid ? CircleCheck : CircleAlert;
  return (
    <>
      <Icon className={`mx-auto size-14 ${paid ? "text-primary" : "text-destructive"}`} aria-hidden />
      <h1 className="mt-4 font-serif text-3xl text-forest">
        {paid ? "Payment successful" : result.status === "refunded" ? "Payment refunded" : "Payment not confirmed"}
      </h1>
      <p className="mt-2 mb-6 text-muted-foreground">
        {paid
          ? `We received $${result.amount}. Your appointment is confirmed.`
          : result.status === "refunded"
            ? "This appointment could no longer be confirmed, so your money is being returned."
            : result.message}
      </p>
      <Button asChild>
        <Link href="/dashboard/patient/appointments">View my appointments</Link>
      </Button>
    </>
  );
}
