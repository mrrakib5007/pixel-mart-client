import type { Metadata } from "next";
import AdminMessagesClient from "@/components/Dashboard/Admin/AdminMessagesClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Support Messages | Admin Dashboard | PixelMart",
  description:
    "Review and manage customer support messages on PixelMart.",
};

// Admin support inbox page
export default function AdminMessagesPage() {
  return <AdminMessagesClient />;
}
