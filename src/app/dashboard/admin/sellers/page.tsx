import type { Metadata } from "next";
import AdminSellersClient from "@/components/Dashboard/Admin/AdminSellersClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller Applications | Admin Dashboard | PixelMart",
  description:
    "Review, approve, or reject Seller applications on PixelMart.",
};

export default function AdminSellersPage() {
  return <AdminSellersClient />;
}
