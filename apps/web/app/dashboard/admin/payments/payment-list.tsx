"use client";

import { Pager } from "@/components/dashboard/pager";
import type { AdminPayment } from "@/lib/types";
import { usePaged } from "@/lib/use-paged";

const LABELS: Record<AdminPayment["status"], { text: string; style: string }> = {
  unpaid: { text: "Unpaid", style: "bg-amber-100 text-amber-900" },
  paid: { text: "Paid", style: "bg-emerald-100 text-emerald-900" },
  refund_due: { text: "Refund due", style: "bg-red-100 text-red-900" },
  refunded: { text: "Refunded", style: "bg-sky-100 text-sky-900" },
};

// The payment audit: every payment that reached Stripe, newest first.
export function PaymentList() {
  const { data, failed, setPage } = usePaged<AdminPayment>("/admin/payments", "payments");

  if (failed) return <p role="alert" className="text-destructive">Could not load payments. Please refresh.</p>;
  if (!data) return <p role="status" className="text-muted-foreground">Loading...</p>;
  if (data.items.length === 0) return <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">No payments yet.</p>;

  return (
    <div>
      <ul className="space-y-3">
        {data.items.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
            <div className="min-w-0">
              <p className="font-semibold">
                {p.patient?.name ?? "Deleted user"} <span className="font-normal text-muted-foreground">paid</span> {p.doctor?.name ?? "a doctor"}
              </p>
              <p className="text-sm break-all text-muted-foreground">{p.patient?.email}</p>
              <p className="text-sm text-muted-foreground">
                {p.paidAt ? new Date(p.paidAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "Not paid"}
                {p.receiptUrl && (
                  <>
                    {" · "}
                    <a href={p.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      Receipt
                    </a>
                  </>
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="font-serif text-xl text-forest">
                {p.currency.toUpperCase() === "USD" ? "$" : `${p.currency.toUpperCase()} `}
                {p.amount}
              </p>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${LABELS[p.status].style}`}>{LABELS[p.status].text}</span>
            </div>
          </li>
        ))}
      </ul>
      <Pager pagination={data.pagination} onPage={setPage} />
    </div>
  );
}
