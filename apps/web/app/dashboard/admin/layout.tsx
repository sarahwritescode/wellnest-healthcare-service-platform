import type { Metadata } from "next";
import { RequireRole } from "@/components/auth/require-role";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";

export const metadata: Metadata = { title: "Admin Dashboard | Wellnest" };

const TABS = [
  { href: "/dashboard/admin", label: "Overview" },
  { href: "/dashboard/admin/doctors", label: "Doctors" },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/appointments", label: "Appointments" },
  { href: "/dashboard/admin/payments", label: "Payments" },
  { href: "/dashboard/admin/messages", label: "Messages" },
];

// Wraps all admin pages: only admins get in, and they share the same tab bar.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireRole role="admin">
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
        <h1 className="mb-6 font-serif text-4xl text-forest">Admin dashboard</h1>
        <DashboardNav tabs={TABS} />
        {children}
      </div>
    </RequireRole>
  );
}
