import type { Metadata } from "next";
import AdminOverviewClient from "@/components/Dashboard/Admin/AdminOverviewClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Overview | Admin Dashboard | PixelMart",
  description:
    "Platform analytics, user statistics, product category distribution, and verified gross revenue for PixelMart Admins.",
};

export default function AdminOverviewPage() {
  return <AdminOverviewClient />;
}
