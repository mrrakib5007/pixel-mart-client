import React from "react";
import type { Metadata } from "next";
import BuyerOverviewClient from "@/components/Dashboard/Buyer/BuyerOverviewClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Buyer Dashboard",
  description:
    "View your purchases, spending summary, downloadable products, and reviews on PixelMart.",
};

export default function BuyerDashboardPage() {
  return <BuyerOverviewClient />;
}
