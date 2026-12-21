"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";

// Shows its content to any logged-in user (patient, doctor or admin). Others are sent to login.
// This is for convenience: the real protection is in the API, which checks every request.
export function RequireUser({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Wait until we know who is logged in, so a page refresh does not log people out.
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <p className="px-5 py-24 text-center text-muted-foreground">Loading...</p>;
  return children;
}
