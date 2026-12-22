import React from "react";
import type { Metadata } from "next";
import BuyerPurchasesClient from "@/components/Dashboard/Buyer/BuyerPurchasesClient";

export const instant = false;

export const metadata: Metadata = {
  title: "My Purchases",
  description:
    "View your completed orders, download digital products, and submit verified reviews on PixelMart.",
};

export default function BuyerPurchasesPage() {
  return <BuyerPurchasesClient />;
}
