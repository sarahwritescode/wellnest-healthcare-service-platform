import type { Metadata } from "next";
import { RequireUser } from "@/components/auth/require-user";
import { ProfileForms } from "./profile-forms";

export const metadata: Metadata = { title: "Profile Settings | Wellnest" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="mb-8 font-serif text-4xl text-forest">Profile settings</h1>
      <RequireUser>
        <ProfileForms />
      </RequireUser>
    </div>
  );
}
