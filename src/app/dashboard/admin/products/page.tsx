import type { Metadata } from "next";
import AdminProductsClient from "@/components/Dashboard/Admin/AdminProductsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Product Management | Admin Dashboard | PixelMart",
  description:
    "Approve, reject, archive, or delete digital products on PixelMart.",
};

export default function AdminProductsPage() {
  return <AdminProductsClient />;
}
