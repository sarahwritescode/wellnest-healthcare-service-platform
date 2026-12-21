"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart } from "@/components/dashboard/bar-chart";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AdminStats, Pagination } from "@/lib/types";

export function AdminOverview() {
  const [data, setData] = useState<{ stats: AdminStats; pendingDoctors: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // limit=1: we only want the total number of waiting doctors, not the doctors themselves.
    Promise.all([api<AdminStats>("/analytics/admin"), api<{ pagination: Pagination }>("/admin/doctors?status=pending&limit=1")])
      .then(([stats, doctors]) => setData({ stats, pendingDoctors: doctors.pagination.total }))
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p role="alert" className="text-destructive">Could not load the statistics. Please refresh.</p>;
  if (!data) return <p role="status" className="text-muted-foreground">Loading...</p>;

  const { stats, pendingDoctors } = data;
  const cards = [
    { label: "Total revenue", value: `$${stats.totalRevenue}` },
    { label: "Users", value: String(stats.totalUsers) },
    { label: "Active appointments", value: String(stats.activeAppointments), note: "paid or waiting to pay, not finished" },
    { label: "Doctors to review", value: String(pendingDoctors) },
  ];
  const maxSpecialty = Math.max(...stats.topSpecialties.map((s) => s.appointments), 1);

  return (
    <div className="space-y-8">
      {pendingDoctors > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-secondary p-4">
          <p className="flex-1 text-sm">
            {pendingDoctors} doctor{pendingDoctors === 1 ? " is" : "s are"} waiting for approval.
          </p>
          <Button asChild size="sm">
            <Link href="/dashboard/admin/doctors">Review now</Link>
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

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="mb-4 font-serif text-xl text-forest">Busiest departments</h2>
        {stats.topSpecialties.length === 0 ? (
          <p className="text-sm text-muted-foreground">No appointments yet.</p>
        ) : (
          <ul className="space-y-3">
            {stats.topSpecialties.map((s) => (
              <li key={s.department}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{s.department}</span>
                  <span className="font-semibold">{s.appointments}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${(s.appointments / maxSpecialty) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
