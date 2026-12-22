import type { Metadata } from "next";
import BuyerReviewsClient from "@/components/Dashboard/Buyer/BuyerReviewsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "My Reviews | Buyer Dashboard | PixelMart",
  description:
    "View, edit, and manage your verified digital product reviews on PixelMart.",
};

export default function BuyerReviewsPage() {
  return <BuyerReviewsClient />;
}
