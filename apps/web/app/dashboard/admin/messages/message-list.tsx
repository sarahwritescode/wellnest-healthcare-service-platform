"use client";

import { Pager } from "@/components/dashboard/pager";
import type { AdminMessage } from "@/lib/types";
import { usePaged } from "@/lib/use-paged";

// Messages visitors sent through the Contact page, newest first.
export function MessageList() {
  const { data, failed, setPage } = usePaged<AdminMessage>("/admin/messages", "messages");

  if (failed) return <p role="alert" className="text-destructive">Could not load messages. Please refresh.</p>;
  if (!data) return <p role="status" className="text-muted-foreground">Loading...</p>;
  if (data.items.length === 0) return <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">No messages yet.</p>;

  return (
    <div>
      <ul className="space-y-4">
        {data.items.map((m) => (
          <li key={m.id} className="rounded-2xl border bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-xl text-forest">{m.subject}</h2>
              <time dateTime={m.createdAt} className="text-sm text-muted-foreground">
                {new Date(m.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
              </time>
            </div>
            <p className="text-sm text-muted-foreground">
              From {m.name} ·{" "}
              <a href={`mailto:${m.email}`} className="text-primary underline">
                {m.email}
              </a>
            </p>
            {/* whitespace-pre-wrap keeps the sender's line breaks. React escapes the text, so it cannot run code. */}
            <p className="mt-3 text-sm break-words whitespace-pre-wrap">{m.message}</p>
          </li>
        ))}
      </ul>
      <Pager pagination={data.pagination} onPage={setPage} />
    </div>
  );
}
