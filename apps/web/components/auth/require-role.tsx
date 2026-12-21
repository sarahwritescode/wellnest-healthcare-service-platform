"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { UserRole } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";

// Shows its content only to a logged-in user with the right role. Others are sent to login.
// This is for convenience: the real protection is in the API, which checks every request.
export function RequireRole({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Wait until we know who is logged in, so a page refresh does not log people out.
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <p className="px-5 py-24 text-center text-muted-foreground">Loading...</p>;
  if (user.role !== role) {
    return (
      <div className="px-5 py-24 text-center">
        <p className="mb-4 text-muted-foreground">This page is for {role} accounts.</p>
        <Button asChild>
          <Link href="/">Go home</Link>
        </Button>
      </div>
    );
  }
  return children;
}
