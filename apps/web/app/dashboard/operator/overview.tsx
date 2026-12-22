"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart } from "@/components/dashboard/bar-chart";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { ApiError, api } from "@/lib/api";
import { formatDay, formatTime } from "@/lib/format";
import type { OperatorStats, OwnProfile, QueueAppointment } from "@/lib/types";

type Data = { profile: OwnProfile | null; stats: OperatorStats; queue: QueueAppointment[] };

// No profile yet is normal for a new doctor, so a 404 becomes "null" instead of an error.
const loadProfile = () =>
  api<{ profile: OwnProfile }>("/doctors/me")
    .then((d) => d.profile)
    .catch((e) => (e instanceof ApiError && e.status === 404 ? null : Promise.reject(e)));

const PROFILE_MESSAGES = {
  pending: "Your profile is waiting for admin approval. Patients cannot find you until it is approved.",
  rejected: "Your profile was not approved. Check your details and license, then save the profile again to ask for a new review.",
  approved: "Your profile is approved and visible to patients.",
} as const;

export function OperatorOverview() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // The three requests do not depend on each other, so they run at the same time.
    Promise.all([loadProfile(), api<OperatorStats>("/analytics/operator"), api<{ appointments: QueueAppointment[] }>("/appointments/queue")])
      .then(([profile, stats, queue]) => setData({ profile, stats, queue: queue.appointments }))
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p role="alert" className="text-destructive">Could not load your dashboard. Please refresh.</p>;
  if (!data) return <p role="status" className="text-muted-foreground">Loading...</p>;

  const { profile, stats, queue } = data;
  const now = Date.now();
  const upcoming = queue.filter((a) => ["confirmed", "in-progress"].includes(a.status) && Date.parse(a.endTime) > now).slice(0, 5);

  const cards = [
    { label: "Total revenue", value: `$${stats.totalRevenue}` },
    { label: "Appointments", value: String(stats.totalAppointments) },
    {
      label: "Average rating",
      value: stats.averageRating === null ? "No reviews yet" : `${stats.averageRating} / 5`,
      note: stats.reviewCount ? `${stats.reviewCount} review${stats.reviewCount === 1 ? "" : "s"}` : undefined,
    },
    { label: "Coming up", value: String(upcoming.length), note: "paid, not finished" },
  ];

  return (
    <div className="space-y-8">
      {profile ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
          <StatusBadge status={profile.status} />
          <p className="flex-1 text-sm">{PROFILE_MESSAGES[profile.status]}</p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-secondary p-4">
          <p className="flex-1 text-sm">Welcome! Tell patients who you are: your type of doctor, qualifications, gender, location and photo. Then an admin can approve you.</p>
          <Button asChild size="sm">
            <Link href="/dashboard/operator/profile">Create my profile</Link>
          </Button>
        </div>
      )}

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border bg-card p-5">
            <dt className="text-sm text-muted-foreground">{card.label}</dt>
            <dd className="mt-1 font-serif text-3xl text-forest">{card.value}</dd>
            {card.note && <p className="text-xs text-muted-foreground">{card.note}</p>}
          </div>
        ))}
      </dl>

      <div className="grid gap-4 md:grid-cols-2">
        <BarChart title="Revenue per month" data={stats.revenueByMonth.map((r) => ({ month: r.month, value: r.revenue }))} format={(v) => `$${v}`} />
        <BarChart title="Appointments per month" data={stats.appointmentsByMonth.map((a) => ({ month: a.month, value: a.appointments }))} />
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-serif text-2xl text-forest">Next patients</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/operator/appointments">Open queue</Link>
          </Button>
        </div>
        {upcoming.length === 0 ? (
          <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">No paid appointments are waiting.</p>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card p-4">
                <div>
                  <p className="font-semibold">{a.patientName}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDay(a.startTime)}, {formatTime(a.startTime)} – {formatTime(a.endTime)}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
