"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Package,
  ShoppingBag,
  Star,
} from "lucide-react";
import ProductCard, {
  type ProductCardItem,
} from "@/components/Cards/ProductCard";
import { apiUrl } from "@/lib/api";

interface CreatorProfile {
  sellerId: string;
  storeName: string;
  ownerName: string;
  image: string | null;
  bio: string;
  primaryCategory: string;
  isVerifiedSeller: boolean;
  portfolioUrl: string;
  joinedAt: string | null;
  stats: {
    totalProducts: number;
    totalSales: number;
    averageRating: number;
  };
}

function formatJoinedDate(dateStr?: string | null): string {
  if (!dateStr) return "2026";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "2026";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "PM"
  );
}

function getPaginationItems(
  currentPage: number,
  totalPages: number
): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3 || currentPage >= totalPages - 2) {
    return [1, 2, 3, "...", totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}

export default function CreatorStoreClient({ sellerId }: { sellerId: string }) {
  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      apiUrl(
        `/api/products/creators/${encodeURIComponent(sellerId)}?page=${page}&limit=20`
      ),
      { signal: controller.signal }
    )
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Creator store not found.");
        }
        return json.data;
      })
      .then((data) => {
        setCreator(data.creator || null);
        setProducts(Array.isArray(data.products) ? data.products : []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalProducts(data.pagination?.total || 0);
        setErrorMsg(null);
        setImgFailed(false);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to load creator store.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [sellerId, page]);

  if (isLoading) {
    return (
      <div className="bg-brand-bg py-10 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (errorMsg || !creator) {
    return (
      <div className="bg-brand-bg py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-brand-border bg-white p-8 text-center shadow-xs">
          <h1 className="font-jakarta text-xl font-bold text-brand-ink">
            Creator store not found
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            {errorMsg || "The creator storefront you requested could not be found."}
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  const showImage = Boolean(creator.image && !imgFailed);

  return (
    <div className="bg-brand-bg py-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Top Store Details Card */}
        <section
          aria-label="Creator store details"
          className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Circular Avatar / Initials */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-primary/20 bg-linear-to-br from-brand-primary to-brand-secondary text-2xl font-extrabold text-white shadow-sm sm:h-28 sm:w-28 sm:text-3xl">
              {showImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={creator.image as string}
                  alt={creator.storeName}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{getInitials(creator.storeName)}</span>
              )}
            </div>

            {/* Store Metadata */}
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-jakarta text-2xl font-extrabold text-brand-ink sm:text-3xl">
                  {creator.storeName}
                </h1>
                {creator.isVerifiedSeller && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Verified
                  </span>
                )}
              </div>

              <p className="text-sm text-brand-muted">
                by <span className="font-medium text-brand-ink">{creator.ownerName}</span>{" "}
                <span aria-hidden="true">-</span> Joined{" "}
                {formatJoinedDate(creator.joinedAt)}
                {creator.primaryCategory ? ` - ${creator.primaryCategory}` : ""}
              </p>

              {creator.bio && (
                <p className="max-w-3xl text-sm leading-relaxed text-brand-muted">
                  {creator.bio}
                </p>
              )}

              {/* Stats & Portfolio Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">
                  <Package className="h-3.5 w-3.5" aria-hidden="true" />
                  {creator.stats.totalProducts}{" "}
                  {creator.stats.totalProducts === 1 ? "product" : "products"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-brand-secondary">
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  {creator.stats.totalSales}{" "}
                  {creator.stats.totalSales === 1 ? "sale" : "sales"}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  {creator.stats.averageRating > 0
                    ? creator.stats.averageRating.toFixed(1)
                    : "0.0"}
                  <Star
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                  avg
                </span>

                {creator.portfolioUrl && (
                  <a
                    href={creator.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-3 py-1 text-xs font-semibold text-brand-ink transition hover:border-brand-primary hover:text-brand-primary"
                  >
                    Website
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Published Products Section */}
        <section aria-labelledby="published-products-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="published-products-heading"
              className="font-jakarta text-xl font-extrabold text-brand-ink sm:text-2xl"
            >
              Published products
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:underline"
            >
              Explore all marketplace products
            </Link>
          </div>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
              <p className="text-sm text-brand-muted">
                This creator does not have any published products right now.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((product, index) => (
                  <ProductCard
                    key={product._id || product.slug || index}
                    product={product}
                    index={index}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white px-5 py-3.5 text-xs text-brand-muted shadow-xs">
                  <span>
                    Showing page {page} of {totalPages} ({totalProducts} products)
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => {
                        setIsLoading(true);
                        setPage((p) => Math.max(1, p - 1));
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink transition hover:bg-brand-bg disabled:opacity-50"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev
                    </button>

                    {getPaginationItems(page, totalPages).map((item, idx) =>
                      item === "..." ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="px-2 py-1 text-xs font-semibold text-brand-muted"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          aria-current={item === page ? "page" : undefined}
                          onClick={() => {
                            if (item === page) return;
                            setIsLoading(true);
                            setPage(item);
                          }}
                          className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition ${
                            item === page
                              ? "border-brand-primary bg-brand-primary text-white"
                              : "border-brand-border bg-white text-brand-ink hover:bg-brand-bg"
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => {
                        setIsLoading(true);
                        setPage((p) => Math.min(totalPages, p + 1));
                      }}
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink transition hover:bg-brand-bg disabled:opacity-50"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
