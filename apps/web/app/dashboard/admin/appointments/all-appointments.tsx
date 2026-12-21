"use client";

import { useState } from "react";
import { APPOINTMENT_STATUSES } from "@wellnest/shared";
import { Pager } from "@/components/dashboard/pager";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { formatDay, formatTime } from "@/lib/format";
import type { AdminAppointment } from "@/lib/types";
import { usePaged } from "@/lib/use-paged";

export function AllAppointments() {
  const [status, setStatus] = useState("");
  const { data, failed, setPage } = usePaged<AdminAppointment>("/admin/appointments", "appointments", { status });

  if (failed) return <p role="alert" className="text-destructive">Could not load appointments. Please refresh.</p>;

  return (
    <div>
      <label className="mb-5 flex items-center gap-3 text-sm font-medium">
        Status
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-11 rounded-lg border bg-card px-3 text-sm capitalize outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="">All</option>
          {APPOINTMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      {!data ? (
        <p role="status" className="text-muted-foreground">Loading...</p>
      ) : data.items.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">No appointments found.</p>
      ) : (
        <>
          <ul className="space-y-3">
            {data.items.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
                <div>
                  <p className="font-semibold">
                    {a.patientName} <span className="font-normal text-muted-foreground">with</span> {a.doctorName}
                  </p>
                  <p className="text-sm">
                    {formatDay(a.startTime)}, {formatTime(a.startTime)} – {formatTime(a.endTime)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {a.mode === "online" ? "Online" : "In person"} · ${a.fee} · {a.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
          <Pager pagination={data.pagination} onPage={setPage} />
        </>
      )}
    </div>
  );
}
