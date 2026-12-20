"use client"; // runs in the browser, so times are shown in the visitor's own time zone

import { useSyncExternalStore } from "react";
import type { Slot } from "@/lib/types";

const subscribe = () => () => {};

export function SlotList({ slots }: { slots: Slot[] }) {
  // false on the server, true in the browser. The server does not know the visitor's time zone.
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  if (slots.length === 0) return <p className="text-sm text-muted-foreground">No free times at the moment.</p>;
  if (!inBrowser) return <p className="text-sm text-muted-foreground">Loading times...</p>;

  // Group the times under their day.
  const days = new Map<string, Slot[]>();
  for (const slot of slots) {
    const day = new Date(slot.startTime).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    days.set(day, [...(days.get(day) ?? []), slot]);
  }
  const time = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <div className="space-y-5">
      {[...days].map(([day, daySlots]) => (
        <div key={day}>
          <h3 className="mb-2 text-sm font-semibold">{day}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {daySlots.map((slot) => (
              <li key={slot.id} className="rounded-lg border bg-background px-3 py-2 text-sm">
                <span className="block font-semibold">
                  {time(slot.startTime)} – {time(slot.endTime)}
                </span>
                <span className="text-muted-foreground">
                  {slot.mode === "online" ? "Online" : "In person"} · ${slot.fee}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
