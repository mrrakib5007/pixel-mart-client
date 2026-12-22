import type { Metadata } from "next";
import SellerSalesClient from "@/components/Dashboard/Seller/SellerSalesClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Sales | Seller Dashboard | PixelMart",
  description:
    "View verified paid sales, platform commission, and net earnings for your PixelMart products.",
};

export default function SellerSalesPage() {
  return <SellerSalesClient />;
}
