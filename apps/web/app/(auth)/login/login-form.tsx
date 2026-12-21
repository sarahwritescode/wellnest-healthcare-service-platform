"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { toast } from "sonner";
import { loginSchema } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { Field } from "@/components/auth/field";
import { PasswordField } from "@/components/auth/password-field";
import { Button } from "@/components/ui/button";
import { fieldErrors } from "@/lib/form";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const { login } = useAuth();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const ready = useHydrated();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    // The same rules the server uses, so mistakes show up immediately.
    const result = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) return setErrors(fieldErrors(result.error.issues));

    setErrors({});
    setBusy(true);
    try {
      const user = await login(result.data);
      toast.success(`Welcome back, ${user.name}`);
      router.push(returnTo);
    } catch (error) {
      toast.error((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="space-y-4">
      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <PasswordField label="Password" name="password" autoComplete="current-password" error={errors.password} />
      <Button type="submit" size="lg" className="w-full" disabled={busy || !ready}>
        {busy ? "Logging in..." : "Login"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Register as a patient
        </Link>{" "}
        or{" "}
        <Link href="/register?role=doctor" className="font-semibold text-primary hover:underline">
          as a doctor
        </Link>
      </p>
    </form>
  );
}
