import type { Metadata } from "next";
import SellerEarningsClient from "@/components/Dashboard/Seller/SellerEarningsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Earnings | Seller Dashboard | PixelMart",
  description:
    "Track your gross sales, 10% platform commission, and 90% net creator earnings on PixelMart.",
};

export default function SellerEarningsPage() {
  return <SellerEarningsClient />;
}
