import type { Metadata } from "next";
import { RequireRole } from "@/components/auth/require-role";
import { PageHeader } from "@/components/layout/page-header";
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
      <PageHeader title="Admin dashboard" className="[&>div]:py-8 md:[&>div]:py-10" />
      <div className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <DashboardNav tabs={TABS} />
        {children}
      </div>
    </RequireRole>
  );
}
