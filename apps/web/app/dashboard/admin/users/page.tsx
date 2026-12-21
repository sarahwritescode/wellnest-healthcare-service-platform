import type { Metadata } from "next";
import { UserManager } from "./user-manager";

export const metadata: Metadata = { title: "Manage Users | Wellnest" };

export default function UsersPage() {
  return <UserManager />;
}
