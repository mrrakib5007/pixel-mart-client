"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageSquare,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface AdminReviewRow {
  _id: string;
  productId: string;
  productName: string;
  productSlug: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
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

export default function AdminReviewsClient() {
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [ratingFilter, setRatingFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Moderation removal modal
  const [removeTarget, setRemoveTarget] = useState<AdminReviewRow | null>(null);
  const [moderationReason, setModerationReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [isRemoving, setIsRemoving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
      limit: "10",
    });
    if (ratingFilter) params.set("rating", ratingFilter);
    if (debouncedSearch) params.set("search", debouncedSearch);

    fetch(apiUrl(`/api/admin/reviews?${params.toString()}`), {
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
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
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
  }, [ratingFilter, debouncedSearch, page, refreshTick]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!removeTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [removeTarget]);

  const handleConfirmRemove = async () => {
    if (!removeTarget) return;
    const trimmed = moderationReason.trim();
    if (trimmed.length < 5) {
      setReasonError("Please provide a moderation reason (at least 5 characters).");
      return;
    }

    setIsRemoving(true);
    setReasonError("");
    try {
      const res = await fetch(
        apiUrl(`/api/admin/reviews/${removeTarget._id}`),
        {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ moderationReason: trimmed }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to remove review.");
      }
      toast.success(json.message || "Review removed.");
      setRemoveTarget(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Could not remove review.");
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Review Management
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Monitor customer feedback and moderate reviews that violate platform rules.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-brand-primary-soft px-4 py-2 text-xs font-semibold text-brand-primary">
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          {total} Total Reviews
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <select
          aria-label="Filter reviews by rating"
          value={ratingFilter}
          onChange={(e) => {
            setIsLoading(true);
            setRatingFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-10 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
        >
          <option value="">All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} Star{r > 1 ? "s" : ""}
            </option>
          ))}
        </select>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search reviewer, product, comment..."
            aria-label="Search reviews"
            className="min-h-10 w-full rounded-xl border border-brand-border bg-white py-2 pr-9 pl-9 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-brand-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Reviews Table */}
      {isLoading ? (
        <div className="space-y-3 rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-200/70" />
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
          <p className="font-jakarta text-lg font-bold text-brand-ink">
            No reviews found
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            No customer reviews match your current filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {reviews.map((rev) => (
              <div key={`${rev._id}-m`} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-brand-ink">
                    {rev.reviewerName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating}.0
                  </span>
                </div>
                <Link
                  href={`/products/${rev.productSlug}`}
                  className="inline-flex max-w-full items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                >
                  <span className="truncate">{rev.productName}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </Link>
                <p className="text-xs leading-relaxed text-brand-muted">
                  {rev.comment}
                </p>
                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-brand-muted">
                  <span>{formatDate(rev.createdAt)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoveTarget(rev);
                      setModerationReason("");
                      setReasonError("");
                    }}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-200 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Reviewer</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Rating</th>
                  <th className="px-4 py-3.5">Comment</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="transition hover:bg-brand-bg/40">
                    <td className="px-5 py-3.5 font-semibold text-brand-ink">
                      {rev.reviewerName}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/products/${rev.productSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                      >
                        <span className="max-w-44 truncate">
                          {rev.productName}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-72 truncate text-xs text-brand-muted">
                        {rev.comment}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {formatDate(rev.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setRemoveTarget(rev);
                          setModerationReason("");
                          setReasonError("");
                        }}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 text-xs text-brand-muted">
              <span>
                Page {page} of {totalPages} ({total} reviews)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink hover:bg-brand-bg disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                {getPaginationItems(page, totalPages).map((item, idx) =>
                  item === "..." ? (
                    <span key={`e-${idx}`} className="px-2 font-semibold">
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        if (item === page) return;
                        setIsLoading(true);
                        setPage(item);
                      }}
                      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold ${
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
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink hover:bg-brand-bg disabled:opacity-50"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Moderation Removal Modal */}
      {removeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-review-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <h2
              id="remove-review-modal-title"
              className="font-jakarta text-lg font-bold text-brand-ink"
            >
              Remove Review
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Removing review by{" "}
              <span className="font-semibold text-brand-ink">
                {removeTarget.reviewerName}
              </span>{" "}
              on{" "}
              <span className="font-semibold text-brand-ink">
                {removeTarget.productName}
              </span>
              .
            </p>
            <div className="mt-3 rounded-xl bg-brand-bg p-3 text-xs text-brand-muted">
              &ldquo;{removeTarget.comment}&rdquo;
            </div>
            <label
              htmlFor="admin-review-mod-reason"
              className="mt-4 block text-xs font-semibold text-brand-ink"
            >
              Moderation Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              id="admin-review-mod-reason"
              rows={3}
              value={moderationReason}
              onChange={(e) => {
                setModerationReason(e.target.value);
                if (reasonError) setReasonError("");
              }}
              placeholder="Explain why this review violates platform rules..."
              className="mt-1.5 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            />
            {reasonError && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {reasonError}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isRemoving}
                onClick={() => setRemoveTarget(null)}
                className="inline-flex min-h-10 items-center rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRemoving}
                onClick={handleConfirmRemove}
                className="inline-flex min-h-10 items-center rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {isRemoving ? "Removing..." : "Confirm Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
