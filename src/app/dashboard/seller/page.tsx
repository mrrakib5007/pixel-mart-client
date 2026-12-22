import type { Metadata } from "next";
import SellerOverviewClient from "@/components/Dashboard/Seller/SellerOverviewClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Overview | Seller Dashboard | PixelMart",
  description:
    "View your PixelMart seller store analytics, product counts, monthly earnings, and best-selling digital products.",
};

export default function SellerOverviewPage() {
  return <SellerOverviewClient />;
}
