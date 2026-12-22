import type { Metadata } from "next";
import SellerProductsClient from "@/components/Dashboard/Seller/SellerProductsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "My Products | Seller Dashboard | PixelMart",
  description:
    "View and manage your digital product listings, approval statuses, and sales on PixelMart.",
};

export default function SellerProductsPage() {
  return <SellerProductsClient />;
}
