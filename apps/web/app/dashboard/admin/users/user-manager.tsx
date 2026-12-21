"use client";

import { useState } from "react";
import { toast } from "sonner";
import { USER_ROLES } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { Pager } from "@/components/dashboard/pager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import type { AdminUser } from "@/lib/types";
import { usePaged } from "@/lib/use-paged";

const selectClass = "h-11 rounded-lg border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function UserManager() {
  const { user: me } = useAuth();
  const [role, setRole] = useState("");
  const [search, setSearch] = useState(""); // what is in the box
  const [applied, setApplied] = useState(""); // what was searched, so we do not search on every key press
  const { data, failed, setPage, reload } = usePaged<AdminUser>("/admin/users", "users", { role, search: applied });
  const [busy, setBusy] = useState<string | null>(null);
  const [newRole, setNewRole] = useState<{ id: string; role: string } | null>(null); // waiting for "Yes, change it"

  async function update(target: AdminUser, change: { isActive?: boolean; role?: string }, done: string) {
    setBusy(target.id);
    try {
      await api(`/admin/users/${target.id}`, { method: "PATCH", body: change });
      toast.success(done);
    } catch (error) {
      toast.error((error as Error).message);
    }
    setNewRole(null);
    await reload();
    setBusy(null);
  }

  if (failed) return <p role="alert" className="text-destructive">Could not load users. Please refresh.</p>;

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setApplied(search.trim());
          setPage(1);
        }}
        className="mb-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]"
      >
        <Input aria-label="Search by name or email" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} className="h-11" />
        <select
          aria-label="Filter by role"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="">All roles</option>
          {USER_ROLES.map((r) => (
            <option key={r} value={r} className="capitalize">
              {r}
            </option>
          ))}
        </select>
        <Button type="submit">Search</Button>
      </form>

      {!data ? (
        <p role="status" className="text-muted-foreground">Loading...</p>
      ) : data.items.length === 0 ? (
        <p className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">No users match.</p>
      ) : (
        <>
          <ul className="space-y-3">
            {data.items.map((u) => {
              const isMe = u.id === me?.id;
              return (
                <li key={u.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{u.name}</p>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-forest capitalize">{u.role}</span>
                      {!u.isActive && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-900">Suspended</span>}
                    </div>
                    <p className="text-sm break-all text-muted-foreground">{u.email}</p>
                  </div>
                  {isMe ? (
                    <span className="text-sm text-muted-foreground">This is you</span>
                  ) : newRole?.id === u.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm">
                        Make {u.name} a <strong>{newRole.role}</strong>?
                      </span>
                      <Button size="sm" disabled={busy === u.id} onClick={() => update(u, { role: newRole.role }, "Role changed")}>
                        Yes, change it
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setNewRole(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Role of ${u.name}`}
                        value={u.role}
                        onChange={(e) => e.target.value !== u.role && setNewRole({ id: u.id, role: e.target.value })}
                        className={`${selectClass} h-9 capitalize`}
                      >
                        {USER_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <Button
                        size="sm"
                        variant={u.isActive ? "outline" : "default"}
                        disabled={busy === u.id}
                        onClick={() => update(u, { isActive: !u.isActive }, u.isActive ? "Account suspended" : "Account reactivated")}
                      >
                        {u.isActive ? "Suspend" : "Reactivate"}
                      </Button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <Pager pagination={data.pagination} onPage={setPage} />
        </>
      )}
    </div>
  );
}
