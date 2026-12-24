import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RequireUser } from "@/components/auth/require-user";
import { ProfileForms } from "./profile-forms";

export const metadata: Metadata = { title: "Profile Settings | Wellnest" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile settings" className="[&>div]:py-8 md:[&>div]:py-10" />
      <div className="mx-auto max-w-3xl px-5 py-10 md:px-8">
        <RequireUser>
          <ProfileForms />
        </RequireUser>
      </div>
    </>
  );
}
