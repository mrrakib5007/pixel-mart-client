import type { Metadata } from "next";
import AddProductClient from "@/components/Dashboard/Seller/AddProductClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Add Product | Seller Dashboard | PixelMart",
  description:
    "Submit a new digital product to PixelMart for Admin review and approval.",
};

export default function SellerAddProductPage() {
  return <AddProductClient />;
}
