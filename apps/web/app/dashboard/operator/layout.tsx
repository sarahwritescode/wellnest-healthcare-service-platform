import type { Metadata } from "next";
import { RequireRole } from "@/components/auth/require-role";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export const metadata: Metadata = { title: "Doctor Dashboard | Wellnest" };

const TABS = [
  { href: "/dashboard/operator", label: "Overview" },
  { href: "/dashboard/operator/appointments", label: "Patient queue" },
  { href: "/dashboard/operator/slots", label: "My slots" },
  { href: "/dashboard/operator/profile", label: "Professional profile" },
];

// Wraps all four doctor pages: only doctors get in, and they all share the same tab bar.
export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="doctor">
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
        <h1 className="mb-6 font-serif text-4xl text-forest">Doctor dashboard</h1>
        <DashboardNav tabs={TABS} />
        {children}
      </div>
    </RequireRole>
  );
}
