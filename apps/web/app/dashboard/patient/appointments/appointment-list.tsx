"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { goToCheckout } from "@/lib/checkout";
import { formatDay, formatTime } from "@/lib/format";
import type { Appointment } from "@/lib/types";

const STATUS_STYLES: Record<Appointment["status"], string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-secondary text-forest",
  "in-progress": "bg-sky-100 text-sky-900",
  completed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-red-100 text-red-900",
};

export function AppointmentList() {
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null); // which one is about to be cancelled
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api<{ appointments: Appointment[] }>("/appointments/mine")
        .then((data) => setAppointments(data.appointments))
        .catch(() => setFailed(true)),
    [],
  );
  useEffect(() => void load(), [load]);

  async function pay(id: string) {
    setBusy(true);
    try {
      await goToCheckout(id);
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  }

  async function cancel(id: string) {
    setBusy(true);
    try {
      await api(`/appointments/${id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled");
    } catch (error) {
      toast.error((error as Error).message);
    }
    await load();
    setConfirming(null);
    setBusy(false);
  }

  if (failed) return <p role="alert" className="text-destructive">Could not load your appointments. Please refresh.</p>;
  if (!appointments) return <p role="status" className="text-muted-foreground">Loading...</p>;
  if (appointments.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-10 text-center">
        <p className="mb-4 text-muted-foreground">You have no appointments yet.</p>
        <Button asChild>
          <Link href="/doctors">Find a specialist</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {appointments.map((a) => (
        <li key={a.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-xl text-forest">{a.doctorName}</h2>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[a.status]}`}>
                {a.status}
              </span>
            </div>
            <p className="text-sm">
              {formatDay(a.startTime)}, {formatTime(a.startTime)} – {formatTime(a.endTime)}
            </p>
            <p className="text-sm text-muted-foreground">
              {a.mode === "online" ? "Online" : `In person${a.clinicName ? ` at ${a.clinicName}` : ""}`} · ${a.fee} ·{" "}
              {a.paymentStatus === "paid" ? "Paid" : "Unpaid"}
            </p>
          </div>
          {a.status === "pending" && (
            <div className="flex flex-wrap gap-2">
              {confirming === a.id ? (
                <>
                  <Button variant="destructive" size="sm" disabled={busy} onClick={() => cancel(a.id)}>
                    Yes, cancel it
                  </Button>
                  <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirming(null)}>
                    Keep it
                  </Button>
                </>
              ) : (
                <>
                  {new Date(a.startTime) > new Date() && (
                    <Button size="sm" disabled={busy} onClick={() => pay(a.id)}>
                      Pay now
                    </Button>
                  )}
                  <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirming(a.id)}>
                    Cancel
                  </Button>
                </>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
