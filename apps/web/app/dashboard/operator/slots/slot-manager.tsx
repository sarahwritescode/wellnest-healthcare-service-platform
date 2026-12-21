"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { SLOT_MODES, slotSchema } from "@wellnest/shared";
import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { fieldErrors } from "@/lib/form";
import { formatDay, formatTime } from "@/lib/format";
import type { MySlot, OwnProfile } from "@/lib/types";

const selectClass = "h-12 w-full rounded-lg border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

// The date and time boxes give local time. new Date(...) reads them as local time,
// and toISOString() turns that into UTC, which is what the database stores.
const toUtc = (date: string, time: string) => {
  const d = new Date(`${date}T${time}`);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
};

export function SlotManager() {
  const [slots, setSlots] = useState<MySlot[] | null>(null);
  const [profile, setProfile] = useState<OwnProfile | null | undefined>(undefined); // undefined = still loading
  const [failed, setFailed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null); // slot waiting for "Yes, remove it"

  const load = useCallback(
    () =>
      api<{ slots: MySlot[] }>("/slots/mine")
        .then((d) => setSlots(d.slots))
        .catch(() => setFailed(true)),
    [],
  );

  useEffect(() => {
    void load();
    api<{ profile: OwnProfile }>("/doctors/me")
      .then((d) => setProfile(d.profile))
      .catch((e) => (e instanceof ApiError && e.status === 404 ? setProfile(null) : setFailed(true)));
  }, [load]);

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = new FormData(form);
    const date = String(f.get("date"));
    const parsed = slotSchema.safeParse({
      startTime: toUtc(date, String(f.get("start"))),
      endTime: toUtc(date, String(f.get("end"))),
      fee: Number(f.get("fee")),
      mode: f.get("mode"),
    });
    if (!parsed.success) {
      const found = fieldErrors(parsed.error.issues);
      // The form has "date", "start" and "end" boxes, but the schema names them startTime and endTime.
      setErrors({ date: found.startTime ?? "", start: found.startTime ?? "", end: found.endTime ?? "", fee: found.fee ?? "", mode: found.mode ?? "" });
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await api("/slots", { method: "POST", body: parsed.data });
      toast.success("Slot added");
      form.reset();
      await load();
    } catch (error) {
      toast.error((error as Error).message);
    }
    setSaving(false);
  }

  async function remove(id: string) {
    try {
      await api(`/slots/${id}`, { method: "DELETE" });
      toast.success("Slot removed");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setRemoving(null);
    await load();
  }

  if (failed) return <p role="alert" className="text-destructive">Could not load your slots. Please refresh.</p>;
  if (!slots || profile === undefined) return <p role="status" className="text-muted-foreground">Loading...</p>;

  if (!profile) {
    return (
      <div className="rounded-2xl border bg-card p-10 text-center">
        <p className="mb-4 text-muted-foreground">Create your professional profile before adding slots.</p>
        <Button asChild>
          <Link href="/dashboard/operator/profile">Create my profile</Link>
        </Button>
      </div>
    );
  }

  const today = new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd in local time

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form onSubmit={add} noValidate className="h-fit space-y-4 rounded-2xl border bg-card p-5">
        <h2 className="font-serif text-xl text-forest">Add a slot</h2>
        <Field label="Date" name="date" type="date" min={today} required error={errors.date} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts" name="start" type="time" required error={errors.start} />
          <Field label="Ends" name="end" type="time" required error={errors.end} />
        </div>
        <Field label="Fee ($)" name="fee" type="number" min={1} defaultValue={profile.consultationFee} required error={errors.fee} />
        <label className="block text-sm font-medium">
          Type
          <select name="mode" defaultValue="in-person" className={`${selectClass} mt-1.5`}>
            {SLOT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode === "online" ? "Online" : "In person"}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" className="w-full" disabled={saving}>
          {saving ? "Adding..." : "Add slot"}
        </Button>
        <p className="text-xs text-muted-foreground">Times are in your own time zone. A slot lasts 10 minutes to 4 hours.</p>
      </form>

      <section>
        <h2 className="mb-3 font-serif text-xl text-forest">Upcoming slots</h2>
        {slots.length === 0 ? (
          <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">You have no upcoming slots. Add one to start receiving patients.</p>
        ) : (
          <ul className="space-y-3">
            {slots.map((slot) => (
              <li key={slot.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
                <div>
                  <p className="font-semibold">
                    {formatDay(slot.startTime)}, {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {slot.mode === "online" ? "Online" : "In person"} · ${slot.fee}
                  </p>
                </div>
                {slot.isBooked ? (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-forest">Booked</span>
                ) : removing === slot.id ? (
                  <div className="flex gap-2">
                    <Button variant="destructive" size="sm" onClick={() => remove(slot.id)}>
                      Yes, remove it
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setRemoving(null)}>
                      Keep it
                    </Button>
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => setRemoving(slot.id)}>
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
