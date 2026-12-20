import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Payment cancelled | Wellnest" };

export default function CancelPage() {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <h1 className="font-serif text-3xl text-forest">Payment not completed</h1>
      <p className="mt-2 mb-6 text-muted-foreground">
        You have not been charged. Your time is still reserved as pending: you can pay for it or cancel it.
      </p>
      <Button asChild>
        <Link href="/dashboard/patient/appointments">Go to my appointments</Link>
      </Button>
    </div>
  );
}
