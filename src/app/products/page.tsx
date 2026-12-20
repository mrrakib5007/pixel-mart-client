import React, { Suspense } from "react";
import type { Metadata } from "next";
import ExploreProductsClient from "@/components/Products/ExploreProductsClient";

export const metadata: Metadata = {
  title: "Explore Products",
  description:
    "Discover and filter digital products on PixelMart including website templates, UI kits, AI subscriptions, marketing tools, VPN keys, source code, and e-books.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-brand-border/60" />
        </div>
      }
    >
      <ExploreProductsClient />
    </Suspense>
  );
}
