"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { changePasswordSchema, profileUpdateSchema, type PublicUser } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { Field } from "@/components/auth/field";
import { PasswordField } from "@/components/auth/password-field";
import { DoctorPhoto } from "@/components/doctors/doctor-photo";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { fieldErrors } from "@/lib/form";
import { useHydrated } from "@/lib/use-hydrated";

const DASHBOARDS = { patient: "/dashboard/patient", doctor: "/dashboard/operator", admin: "/dashboard/admin" } as const;

function DetailsForm({ user }: { user: PublicUser }) {
  const { updateUser } = useAuth();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(user.avatarUrl ?? "");
  const ready = useHydrated();

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = profileUpdateSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const data = await api<{ user: PublicUser }>("/auth/me", { method: "PATCH", body: parsed.data });
      updateUser(data.user);
      setPreview(data.user.avatarUrl ?? "");
      toast.success("Profile saved");
    } catch (error) {
      toast.error((error as Error).message);
    }
    setSaving(false);
  }

  return (
    <form method="post" onSubmit={save} noValidate className="space-y-5 rounded-2xl border bg-card p-6">
      <div className="flex flex-wrap items-center gap-5">
        <DoctorPhoto name={user.name} imageUrl={preview || undefined} className="size-24 rounded-full text-4xl" />
        <div>
          <h2 className="font-serif text-2xl text-forest">{user.name}</h2>
          <p className="text-sm break-all text-muted-foreground">{user.email}</p>
          <p className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-forest capitalize">{user.role}</span>
            <Link href={DASHBOARDS[user.role]} className="text-sm font-semibold text-primary underline">
              Go to my dashboard
            </Link>
          </p>
        </div>
      </div>

      <Field label="Full name" name="name" autoComplete="name" defaultValue={user.name} error={errors.name} />
      <Field label="Phone number (optional)" name="phone" type="tel" autoComplete="tel" placeholder="+8801712345678" defaultValue={user.phone} error={errors.phone} />
      <Field
        label="Profile picture link (optional)"
        name="avatarUrl"
        type="url"
        placeholder="https://..."
        defaultValue={user.avatarUrl}
        error={errors.avatarUrl}
        onBlur={(e) => /^https:\/\//.test(e.currentTarget.value) && setPreview(e.currentTarget.value)}
      />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <input id="email" value={user.email} readOnly disabled className="h-12 w-full rounded-lg border bg-muted px-3 text-sm text-muted-foreground" />
        <p className="mt-1 text-xs text-muted-foreground">Your email is your login, so it cannot be changed here.</p>
      </div>
      <Button type="submit" size="lg" disabled={saving || !ready}>
        {saving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

function PasswordForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const ready = useHydrated();

  async function change(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const parsed = changePasswordSchema.safeParse(f);
    const found = parsed.success ? {} : fieldErrors(parsed.error.issues);
    if (f.newPassword !== f.confirmPassword) found.confirmPassword = "Passwords do not match";
    if (!parsed.success || found.confirmPassword) {
      setErrors(found);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await api("/auth/change-password", { method: "POST", body: parsed.data });
      toast.success("Password changed");
      form.reset();
    } catch (error) {
      toast.error((error as Error).message);
    }
    setSaving(false);
  }

  return (
    <form method="post" onSubmit={change} noValidate className="space-y-5 rounded-2xl border bg-card p-6">
      <h2 className="font-serif text-2xl text-forest">Change password</h2>
      <PasswordField label="Current password" name="currentPassword" autoComplete="current-password" error={errors.currentPassword} />
      <PasswordField label="New password" name="newPassword" autoComplete="new-password" error={errors.newPassword} />
      <PasswordField label="Confirm new password" name="confirmPassword" autoComplete="new-password" error={errors.confirmPassword} />
      <Button type="submit" size="lg" variant="outline" disabled={saving || !ready}>
        {saving ? "Changing..." : "Change password"}
      </Button>
    </form>
  );
}

export function ProfileForms() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="space-y-8">
      {/* key: rebuild the form if the user changes, so its boxes show the right values */}
      <DetailsForm key={user.id} user={user} />
      <PasswordForm />
    </div>
  );
}
