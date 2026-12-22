import type { Metadata } from "next";
import BuyerProfileClient from "@/components/Dashboard/Buyer/BuyerProfileClient";

export const instant = false;

export const metadata: Metadata = {
  title: "My Profile | Buyer Dashboard | PixelMart",
  description:
    "View and update your PixelMart buyer profile, photo, and contact details.",
};

export default function BuyerProfilePage() {
  return <BuyerProfileClient />;
}
