import type { Metadata } from "next";
import BecomeSellerClient from "@/components/BecomeSeller/BecomeSellerClient";

export const metadata: Metadata = {
  title: "Become a Seller | PixelMart",
  description:
    "Apply to become a verified creator on PixelMart, open your digital storefront, and keep 90% of every sale.",
};

export default function BecomeSellerPage() {
  return <BecomeSellerClient />;
}
