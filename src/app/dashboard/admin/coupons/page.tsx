import type { Metadata } from "next";
import AdminCouponsClient from "@/components/Dashboard/Admin/AdminCouponsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Coupons | Admin Dashboard | PixelMart",
  description: "Create and manage promotional coupons on PixelMart.",
};

export default function AdminCouponsPage() {
  return <AdminCouponsClient />;
}
