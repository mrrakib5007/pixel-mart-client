"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CreatorCard, {
  type CreatorCardItem,
} from "@/components/Cards/CreatorCard";
import { apiUrl } from "@/lib/api";

export default function FeaturedCreators() {
  const [creators, setCreators] = useState<CreatorCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function fetchCreators() {
      try {
        const res = await fetch(apiUrl("/api/products/creators"));
        if (!res.ok) throw new Error("Failed to load featured creators");
        const json = await res.json();
        if (!ignore && Array.isArray(json.data)) {
          setCreators(json.data.slice(0, 4));
        }
      } catch {
        if (!ignore) setCreators([]);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    fetchCreators();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section
      aria-labelledby="featured-creators-heading"
      className="border-b border-brand-border bg-brand-bg py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2
              id="featured-creators-heading"
              className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
            >
              Featured Creators
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
              Meet top verified sellers publishing high-quality digital products.
            </p>
          </div>

          <Link
            href="/become-seller"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-brand-border bg-brand-surface px-5 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:self-auto"
          >
            <span>Become a Seller</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 4 Featured Creators Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="flex h-72 animate-pulse flex-col items-center justify-center gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6"
              >
                <div className="h-20 w-20 rounded-full bg-brand-border/70" />
                <div className="h-4 w-32 rounded-md bg-brand-border/70" />
                <div className="h-6 w-36 rounded-full bg-brand-border/60" />
                <div className="mt-auto h-10 w-full rounded-xl bg-brand-border/60" />
              </div>
            ))}
          </div>
        ) : creators.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {creators.map((creator, index) => (
              <CreatorCard
                key={creator.sellerId || creator.sellerName || index}
                creator={creator}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-brand-border bg-brand-surface p-8 text-center">
            <p className="text-sm text-brand-muted">
              No featured creators available right now.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
