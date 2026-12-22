"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { toast } from "sonner";
import { registerSchema, type RegistrableRole } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { Field } from "@/components/auth/field";
import { PasswordField } from "@/components/auth/password-field";
import { Button } from "@/components/ui/button";
import { fieldErrors } from "@/lib/form";

const ROLE_OPTIONS = [
  { value: "patient", label: "Patient", hint: "Book appointments" },
  { value: "doctor", label: "Doctor", hint: "Offer consultations" },
] as const;

export function RegisterForm({ initialRole }: { initialRole: RegistrableRole }) {
  const { register } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState<RegistrableRole>(initialRole);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const ready = useHydrated();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const result = registerSchema.safeParse(values);
    const found = result.success ? {} : fieldErrors(result.error.issues);
    // "Confirm password" exists only on this form, to catch typing mistakes.
    if (values.confirmPassword !== values.password) found.confirmPassword = "Passwords do not match";
    setErrors(found);
    if (!result.success || found.confirmPassword) return;

    setBusy(true);
    try {
      const user = await register(result.data);
      toast.success(
        user.role === "doctor"
          ? "Account created. Please complete your doctor profile now so an admin can approve you."
          : `Welcome to Wellnest, ${user.name}`,
      );
      // A new doctor goes straight to the profile form, because patients cannot find them without it.
      router.push(user.role === "doctor" ? "/dashboard/operator/profile" : "/");
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">I am a</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="cursor-pointer rounded-lg border p-3 transition-colors has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={role === option.value}
                onChange={() => setRole(option.value)}
                className="sr-only"
              />
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="block text-xs text-muted-foreground">{option.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Full name" name="name" autoComplete="name" error={errors.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <PasswordField label="Password" name="password" autoComplete="new-password" error={errors.password} />
      <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" error={errors.confirmPassword} />
      <Field label="Profile image link (optional)" name="avatarUrl" type="url" placeholder="https://..." error={errors.avatarUrl} />
      <Button type="submit" size="lg" className="w-full" disabled={busy || !ready}>
        {busy ? "Creating account..." : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
