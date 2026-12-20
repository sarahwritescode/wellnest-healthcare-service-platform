import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Login | Wellnest" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  // Only addresses inside this website. "//evil.com" or a full link would send people elsewhere.
  const returnTo = typeof next === "string" && /^\/(?![\/\\])/.test(next) ? next : "/";
  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your appointments.">
      <LoginForm returnTo={returnTo} />
    </AuthShell>
  );
}
