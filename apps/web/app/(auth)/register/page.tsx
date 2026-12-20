import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Register | Wellnest" };

// /register?role=doctor opens the form with "Doctor" already chosen.
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <RegisterForm initialRole={role === "doctor" ? "doctor" : "patient"} />
    </AuthShell>
  );
}
