import type { Metadata } from "next";
import SellerReviewsClient from "@/components/Dashboard/Seller/SellerReviewsClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Reviews | Seller Dashboard | PixelMart",
  description:
    "View verified customer reviews and ratings for your PixelMart digital products.",
};

export default function SellerReviewsPage() {
  return <SellerReviewsClient />;
}
