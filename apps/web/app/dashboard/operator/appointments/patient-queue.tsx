"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { formatDay, formatTime } from "@/lib/format";
import type { QueueAppointment } from "@/lib/types";
import { cn } from "@/lib/utils";

// Each tab shows the appointments in these statuses.
const TABS = [
  { id: "upcoming", label: "Upcoming", statuses: ["confirmed", "in-progress"], empty: "No paid appointments are waiting." },
  { id: "pending", label: "Awaiting payment", statuses: ["pending"], empty: "No patient is waiting to pay." },
  { id: "completed", label: "Completed", statuses: ["completed"], empty: "No completed appointments yet." },
] as const;

export function PatientQueue() {
  const [items, setItems] = useState<QueueAppointment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("upcoming");
  const [busy, setBusy] = useState<string | null>(null); // id of the appointment being changed

  const load = useCallback(
    () =>
      api<{ appointments: QueueAppointment[] }>("/appointments/queue")
        .then((d) => setItems(d.appointments))
        .catch(() => setFailed(true)),
    [],
  );
  useEffect(() => void load(), [load]);

  async function move(id: string, status: "in-progress" | "completed") {
    setBusy(id);
    try {
      await api(`/appointments/${id}/status`, { method: "PATCH", body: { status } });
      toast.success(status === "in-progress" ? "Consultation started" : "Consultation completed");
    } catch (error) {
      toast.error((error as Error).message);
    }
    await load();
    setBusy(null);
  }

  if (failed) return <p role="alert" className="text-destructive">Could not load your queue. Please refresh.</p>;
  if (!items) return <p role="status" className="text-muted-foreground">Loading...</p>;

  const current = TABS.find((t) => t.id === tab)!;
  const shown = items.filter((a) => (current.statuses as readonly string[]).includes(a.status));

  return (
    <div>
      <div role="tablist" className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const count = items.filter((a) => (t.statuses as readonly string[]).includes(a.status)).length;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium",
                tab === t.id ? "border-primary bg-secondary text-forest" : "bg-card text-muted-foreground",
              )}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">{current.empty}</p>
      ) : (
        <ul className="space-y-4">
          {shown.map((a) => (
            <li key={a.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl text-forest">{a.patientName}</h2>
                  <StatusBadge status={a.status} />
                </div>
                <p className="text-sm">
                  {formatDay(a.startTime)}, {formatTime(a.startTime)} – {formatTime(a.endTime)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {a.mode === "online" ? "Online" : "In person"} · ${a.fee} · {a.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                </p>
                {a.symptoms && <p className="mt-2 text-sm break-words">Reason: {a.symptoms}</p>}
              </div>
              {a.status === "confirmed" && (
                <Button size="sm" disabled={busy === a.id} onClick={() => move(a.id, "in-progress")}>
                  Start consultation
                </Button>
              )}
              {a.status === "in-progress" && (
                <Button size="sm" disabled={busy === a.id} onClick={() => move(a.id, "completed")}>
                  Mark completed
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
