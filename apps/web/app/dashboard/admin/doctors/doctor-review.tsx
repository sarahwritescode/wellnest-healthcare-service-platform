"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pager } from "@/components/dashboard/pager";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { AdminDoctor } from "@/lib/types";
import { usePaged } from "@/lib/use-paged";
import { cn } from "@/lib/utils";

const TABS = [
  { status: "pending", label: "Waiting for review", empty: "No doctor is waiting for review." },
  { status: "approved", label: "Approved", empty: "No approved doctors yet." },
  { status: "rejected", label: "Rejected", empty: "No rejected doctors." },
] as const;

export function DoctorReview() {
  const [status, setStatus] = useState<(typeof TABS)[number]["status"]>("pending");
  const { data, failed, setPage, reload } = usePaged<AdminDoctor>("/admin/doctors", "doctors", { status });
  const [busy, setBusy] = useState<string | null>(null);

  async function decide(doctor: AdminDoctor, decision: "approved" | "rejected") {
    setBusy(doctor.id);
    try {
      await api(`/admin/doctors/${doctor.id}/status`, { method: "PATCH", body: { status: decision } });
      toast.success(`${doctor.user.name} ${decision}`);
    } catch (error) {
      toast.error((error as Error).message);
    }
    await reload();
    setBusy(null);
  }

  if (failed) return <p role="alert" className="text-destructive">Could not load doctors. Please refresh.</p>;

  return (
    <div>
      <div role="tablist" className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.status}
            role="tab"
            aria-selected={status === t.status}
            onClick={() => {
              setStatus(t.status);
              setPage(1);
            }}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium",
              status === t.status ? "border-primary bg-secondary text-forest" : "bg-card text-muted-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {!data ? (
        <p role="status" className="text-muted-foreground">Loading...</p>
      ) : data.items.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">{TABS.find((t) => t.status === status)!.empty}</p>
      ) : (
        <>
          <ul className="space-y-4">
            {data.items.map((d) => (
              <li key={d.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-xl text-forest">{d.user.name}</h2>
                    <StatusBadge status={d.status} />
                    {!d.user.isActive && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-900">Suspended</span>}
                  </div>
                  <p className="text-sm break-all text-muted-foreground">{d.user.email}</p>
                  <p className="mt-1 text-sm">
                    {d.department} · {d.city} · {d.experienceYears} yrs · ${d.consultationFee}
                  </p>
                  <p className="text-sm">{d.qualifications}</p>
                  <p className="text-sm">
                    License: <strong>{d.licenseNumber}</strong>
                    {d.licenseDocumentUrl ? (
                      <>
                        {" · "}
                        <a href={d.licenseDocumentUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                          View document
                        </a>
                      </>
                    ) : (
                      <span className="text-muted-foreground"> · no document uploaded</span>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  {d.status !== "approved" && (
                    <Button size="sm" disabled={busy === d.id} onClick={() => decide(d, "approved")}>
                      Approve
                    </Button>
                  )}
                  {d.status !== "rejected" && (
                    <Button size="sm" variant="outline" disabled={busy === d.id} onClick={() => decide(d, "rejected")}>
                      Reject
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pager pagination={data.pagination} onPage={setPage} />
        </>
      )}
    </div>
  );
}
