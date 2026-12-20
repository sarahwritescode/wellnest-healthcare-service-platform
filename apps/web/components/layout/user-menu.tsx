"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronDown, LayoutDashboard, LogOut, Settings } from "lucide-react";
import { Avatar, DropdownMenu } from "radix-ui";
import { toast } from "sonner";
import type { PublicUser, UserRole } from "@wellnest/shared";
import { useAuth } from "@/components/auth/auth-provider";

// Where each role's pages live. "operator" is the assignment's word for doctor.
const ROLE_INFO: Record<UserRole, { badge: string; dashboard: string; schedule: string }> = {
  patient: { badge: "Patient", dashboard: "/dashboard/patient", schedule: "My Appointments" },
  doctor: { badge: "Doctor", dashboard: "/dashboard/operator", schedule: "Schedule Queue" },
  admin: { badge: "Admin", dashboard: "/dashboard/admin", schedule: "All Appointments" },
};

const itemClass = "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-highlighted:bg-accent";

export function UserMenu({ user }: { user: PublicUser }) {
  const { logout } = useAuth();
  const router = useRouter();
  const info = ROLE_INFO[user.role];

  async function onLogout() {
    try {
      await logout();
      toast.success("You have been logged out");
      router.push("/");
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex cursor-pointer items-center gap-2 rounded-full border bg-card py-1 pr-2 pl-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        <Avatar.Root className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-semibold text-forest">
          <Avatar.Image src={user.avatarUrl} alt="" className="size-full object-cover" />
          {/* shown when there is no picture, or it fails to load */}
          <Avatar.Fallback>{user.name.charAt(0).toUpperCase()}</Avatar.Fallback>
        </Avatar.Root>
        <span className="hidden max-w-32 truncate text-sm font-medium sm:block">{user.name}</span>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-forest">{info.badge}</span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={8} className="z-50 w-52 rounded-xl border bg-popover p-1.5 shadow-lg">
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href={info.dashboard}>
              <LayoutDashboard className="size-4" /> Dashboard
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href={`${info.dashboard}/appointments`}>
              <CalendarDays className="size-4" /> {info.schedule}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href="/profile">
              <Settings className="size-4" /> Profile Settings
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item onSelect={onLogout} className={`${itemClass} text-destructive`}>
            <LogOut className="size-4" /> Logout
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
