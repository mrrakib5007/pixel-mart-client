import type { Metadata } from "next";
import AdminOrdersClient from "@/components/Dashboard/Admin/AdminOrdersClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Order Management | Admin Dashboard | PixelMart",
  description:
    "Monitor marketplace orders and buyer transactions on PixelMart.",
};

export default function AdminOrdersPage() {
  return <AdminOrdersClient />;
}
