import React from "react";
import type { Metadata } from "next";
import ProtectedRoute from "@/components/Auth/ProtectedRoute";
import BuyerWishlistClient from "@/components/Dashboard/Buyer/BuyerWishlistClient";

export const metadata: Metadata = {
  title: "My Wishlist | PixelMart",
  description: "View and manage your saved digital products on PixelMart.",
};

// Standalone protected Wishlist page for Buyers
export default function WishlistPage() {
  return (
    <ProtectedRoute allowedRoles={["Buyer"]}>
      <BuyerWishlistClient />
    </ProtectedRoute>
  );
}
