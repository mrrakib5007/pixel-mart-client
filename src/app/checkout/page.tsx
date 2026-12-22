import React from "react";
import type { Metadata } from "next";
import ProtectedRoute from "@/components/Auth/ProtectedRoute";
import CheckoutClient from "@/components/Checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review your order summary and pay securely via Stripe on PixelMart.",
};

export default function CheckoutPage() {
  return (
    <ProtectedRoute allowedRoles={["Buyer"]}>
      <CheckoutClient />
    </ProtectedRoute>
  );
}
