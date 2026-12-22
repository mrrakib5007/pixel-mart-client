"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, ExternalLink, MessageSquare, Star } from "lucide-react";
import { apiUrl } from "@/lib/api";

interface SellerReviewItem {
  _id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productCategory: string;
  productThumbnail: string | null;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface FilterProductOption {
  id: string;
  name: string;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function SellerReviewsClient() {
  const [reviews, setReviews] = useState<SellerReviewItem[]>([]);
  const [products, setProducts] = useState<FilterProductOption[]>([]);
  const [summary, setSummary] = useState({ totalReviews: 0, averageRating: 0 });
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedRating, setSelectedRating] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (selectedProductId) params.set("productId", selectedProductId);
    if (selectedRating) params.set("rating", selectedRating);

    fetch(apiUrl(`/api/seller/reviews?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load reviews.");
        }
        return json.data;
      })
      .then((data) => {
        setReviews(data.reviews || []);
        setProducts(data.products || []);
        if (data.summary) setSummary(data.summary);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch reviews.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [selectedProductId, selectedRating, refreshTick]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Customer Reviews
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Verified feedback on your store products (read-only for sellers).
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-brand-bg px-4 py-2 text-center">
            <p className="text-[11px] font-semibold text-brand-muted">Total</p>
            <p className="font-jakarta text-lg font-bold text-brand-ink">
              {summary.totalReviews}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 px-4 py-2 text-center">
            <p className="text-[11px] font-semibold text-amber-800">Avg Rating</p>
            <p className="inline-flex items-center gap-1 font-jakarta text-lg font-bold text-amber-700">
              {summary.averageRating > 0 ? summary.averageRating.toFixed(1) : "0.0"}
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:max-w-xl">
          <div>
            <label
              htmlFor="seller-review-product-filter"
              className="block text-xs font-semibold text-brand-ink"
            >
              Filter by Product
            </label>
            <select
              id="seller-review-product-filter"
              value={selectedProductId}
              onChange={(e) => {
                setIsLoading(true);
                setSelectedProductId(e.target.value);
              }}
              className="mt-1 min-h-10 w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            >
              <option value="">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="seller-review-rating-filter"
              className="block text-xs font-semibold text-brand-ink"
            >
              Filter by Rating
            </label>
            <select
              id="seller-review-rating-filter"
              value={selectedRating}
              onChange={(e) => {
                setIsLoading(true);
                setSelectedRating(e.target.value);
              }}
              className="mt-1 min-h-10 w-full rounded-xl border border-brand-border bg-white px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            >
              <option value="">All Ratings</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={String(r)}>
                  {r} Star{r > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(selectedProductId || selectedRating) && (
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setSelectedProductId("");
              setSelectedRating("");
            }}
            className="inline-flex min-h-10 items-center self-end rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-ink hover:bg-brand-bg"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Reviews List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : errorMsg ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-semibold text-red-700">{errorMsg}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setRefreshTick((t) => t + 1);
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <MessageSquare className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
            No customer reviews found
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-brand-muted">
            {selectedProductId || selectedRating
              ? "No reviews match your selected product or rating filter."
              : "Customer reviews will appear here after verified buyers rate your products."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-5 shadow-xs sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <Link
                  href={`/products/${rev.productSlug}`}
                  className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-brand-border bg-slate-100 sm:block"
                >
                  {rev.productThumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={rev.productThumbnail}
                      alt={rev.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                      Asset
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                      {rev.reviewerName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-brand-muted">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>

                  <Link
                    href={`/products/${rev.productSlug}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 font-jakarta text-base font-bold text-brand-ink hover:text-brand-primary"
                  >
                    <span className="truncate">{rev.productName}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </Link>

                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= rev.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                    <span className="ml-1.5 text-xs font-semibold text-brand-ink">
                      {rev.rating}.0
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                    {rev.comment}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
