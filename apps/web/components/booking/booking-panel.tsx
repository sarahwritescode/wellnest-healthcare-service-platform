"use client"; // runs in the browser: the visitor picks a time, and times are shown in their time zone

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { goToCheckout } from "@/lib/checkout";
import { formatDay, formatTime } from "@/lib/format";
import type { Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

export function BookingPanel({ slots, doctorId }: { slots: Slot[]; doctorId: string }) {
  // false on the server, true in the browser. The server does not know the visitor's time zone.
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  const { user, loading } = useAuth();
  const router = useRouter();
  const [selected, setSelected] = useState<Slot | null>(null);
  const [symptoms, setSymptoms] = useState("");
  const [busy, setBusy] = useState(false);

  if (slots.length === 0) return <p className="text-sm text-muted-foreground">No free times at the moment.</p>;
  if (!inBrowser) return <p className="text-sm text-muted-foreground">Loading times...</p>;

  // Group the times under their day.
  const days = new Map<string, Slot[]>();
  for (const slot of slots) {
    const day = formatDay(slot.startTime);
    days.set(day, [...(days.get(day) ?? []), slot]);
  }

  async function bookAndPay() {
    if (!selected) return;
    setBusy(true);
    let appointmentId: string;
    try {
      // Step 1: reserve the time.
      const data = await api<{ appointment: { id: string } }>("/appointments", {
        method: "POST",
        body: { slotId: selected.id, symptoms: symptoms.trim() || undefined },
      });
      appointmentId = data.appointment.id;
    } catch (error) {
      toast.error((error as Error).message);
      setSelected(null);
      setBusy(false);
      router.refresh(); // someone else may have taken the time: load the list again
      return;
    }
    try {
      // Step 2: pay on Stripe's page.
      await goToCheckout(appointmentId);
    } catch (error) {
      toast.error(`Your time is reserved, but payment could not start. ${(error as Error).message}`);
      router.push("/dashboard/patient/appointments");
    }
  }

  return (
    <div className="space-y-5">
      {[...days].map(([day, daySlots]) => (
        <div key={day}>
          <h3 className="mb-2 text-sm font-semibold">{day}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {daySlots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                aria-pressed={selected?.id === slot.id}
                onClick={() => setSelected(slot)}
                className={cn(
                  "cursor-pointer rounded-lg border bg-background px-3 py-2 text-left text-sm transition-colors hover:border-primary",
                  selected?.id === slot.id && "border-primary bg-secondary ring-2 ring-primary",
                )}
              >
                <span className="block font-semibold">
                  {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                </span>
                <span className="text-muted-foreground">
                  {slot.mode === "online" ? "Online" : "In person"} · ${slot.fee}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* sticky: stays at the bottom of the screen while the list of times scrolls */}
      <div className="sticky bottom-0 space-y-3 border-t bg-card pt-4 pb-2">
        {!selected ? (
          <p className="text-sm text-muted-foreground">Choose a time to book.</p>
        ) : loading ? null : !user ? (
          <Button asChild size="lg" className="w-full">
            <Link href={`/login?next=/doctors/${doctorId}`}>Log in to book</Link>
          </Button>
        ) : user.role !== "patient" ? (
          <p className="text-sm text-muted-foreground">Only patient accounts can book appointments.</p>
        ) : (
          <>
            <label className="block text-sm font-medium">
              What would you like help with? (optional)
              <textarea
                value={symptoms}
                onChange={(event) => setSymptoms(event.target.value)}
                maxLength={1000}
                rows={2}
                className="mt-1 w-full rounded-lg border bg-card p-3 text-sm font-normal outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
            </label>
            <Button size="lg" className="w-full" disabled={busy} onClick={bookAndPay}>
              {busy ? "Opening payment..." : `Book and pay $${selected.fee}`}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
