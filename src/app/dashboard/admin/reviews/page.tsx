import type { Metadata } from "next";
import AdminReviewsClient from "@/components/Dashboard/Admin/AdminReviewsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Review Management | Admin Dashboard | PixelMart",
  description:
    "Moderate customer reviews across PixelMart digital products.",
};

export default function AdminReviewsPage() {
  return <AdminReviewsClient />;
}
