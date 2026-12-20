"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard, {
  type ProductCardItem,
} from "@/components/Cards/ProductCard";
import { apiUrl } from "@/lib/api";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function fetchFeatured() {
      try {
        const res = await fetch(apiUrl("/api/products/featured"));
        if (!res.ok) throw new Error("Failed to load featured products");
        const json = await res.json();
        if (!ignore && Array.isArray(json.data)) {
          setProducts(json.data.slice(0, 8));
        }
      } catch {
        if (!ignore) setProducts([]);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    fetchFeatured();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="border-b border-brand-border bg-brand-surface py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2
              id="featured-products-heading"
              className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
            >
              Featured Digital Products
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
              Handpicked templates, UI kits, software tools, AI subscriptions,
              and digital assets ready for instant download.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-brand-border bg-brand-bg px-5 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:self-auto"
          >
            <span>Explore All</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 8 Featured Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="flex h-96 animate-pulse flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-bg"
              >
                <div className="aspect-16/10 w-full bg-brand-border/60" />
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div className="h-4 w-24 rounded-full bg-brand-border/70" />
                  <div className="h-5 w-4/5 rounded-lg bg-brand-border/70" />
                  <div className="mt-auto h-10 w-full rounded-xl bg-brand-border/60" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product._id || product.slug || product.id || index}
                product={product}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-brand-border bg-brand-bg p-8 text-center">
            <p className="text-sm text-brand-muted">
              No featured products available right now. Please check back soon.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
