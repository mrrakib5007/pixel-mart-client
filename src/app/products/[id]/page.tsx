import React, { Suspense } from "react";
import type { Metadata } from "next";
import ProductDetailsClient from "@/components/Products/ProductDetailsClient";

export const metadata: Metadata = {
  title: "Product Details",
  description:
    "View complete digital product specifications, pricing, order summary, seller details, and verified buyer reviews on PixelMart.",
};

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl bg-brand-border/50" />
        </div>
      }
    >
      <ProductDetailsClient />
    </Suspense>
  );
}
