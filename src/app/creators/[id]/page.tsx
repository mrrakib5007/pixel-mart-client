import React, { Suspense } from "react";
import type { Metadata } from "next";
import CreatorStoreClient from "@/components/Creators/CreatorStoreClient";

export const metadata: Metadata = {
  title: "Creator Storefront | PixelMart",
  description:
    "Explore verified creator store details and published digital products on PixelMart.",
};

async function CreatorStoreLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CreatorStoreClient sellerId={id} />;
}

export default function CreatorStorePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-brand-bg py-10 sm:py-12">
          <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-2xl bg-slate-200/70"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <CreatorStoreLoader params={params} />
    </Suspense>
  );
}
