import type { Metadata } from "next";
import SellerProfileClient from "@/components/Dashboard/Seller/SellerProfileClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller Profile | Seller Dashboard | PixelMart",
  description:
    "Update your PixelMart creator store profile and view your approved digital product listings.",
};

export default function SellerProfilePage() {
  return <SellerProfileClient />;
}
