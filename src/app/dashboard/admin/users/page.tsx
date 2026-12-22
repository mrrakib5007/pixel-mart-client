import type { Metadata } from "next";
import AdminUsersClient from "@/components/Dashboard/Admin/AdminUsersClient";

export const instant = false;

export const metadata: Metadata = {
  title: "User Management | Admin Dashboard | PixelMart",
  description:
    "View registered users, change roles, and block or unblock accounts on PixelMart.",
};

export default function AdminUsersPage() {
  return <AdminUsersClient />;
}
