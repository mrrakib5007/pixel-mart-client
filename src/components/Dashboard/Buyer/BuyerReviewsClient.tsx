"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Calendar,
  ExternalLink,
  MessageSquare,
  Pencil,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface BuyerReviewItem {
  _id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productCategory: string;
  productThumbnail: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt?: string;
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

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`h-4 w-4 ${
            value <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-slate-300"
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export default function BuyerReviewsClient() {
  const [reviews, setReviews] = useState<BuyerReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Edit modal state
  const [editTarget, setEditTarget] = useState<BuyerReviewItem | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [editError, setEditError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<BuyerReviewItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchReviews = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/buyer/reviews"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data) {
      throw new Error(json.message || "Failed to load your reviews.");
    }
    return json.data as BuyerReviewItem[];
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchReviews(controller.signal)
      .then((data) => {
        setReviews(data);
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
  }, [fetchReviews]);

  // Close active modal on Escape key
  useEffect(() => {
    if (!editTarget && !deleteTarget) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (deleteTarget && !isDeleting) {
          setDeleteTarget(null);
        } else if (editTarget && !isSaving) {
          setEditTarget(null);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editTarget, deleteTarget, isSaving, isDeleting]);

  const handleRetry = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchReviews();
      setReviews(data);
    } catch (err) {
      setErrorMsg((err as Error).message || "Unable to fetch reviews.");
    } finally {
      setIsLoading(false);
    }
  };

  const openEditModal = (review: BuyerReviewItem) => {
    setEditTarget(review);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setEditError("");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    const trimmed = editComment.trim();
    if (trimmed.length < 5) {
      setEditError("Please write at least 5 characters for your review.");
      return;
    }
    if (trimmed.length > 500) {
      setEditError("Review comment cannot exceed 500 characters.");
      return;
    }

    setIsSaving(true);
    setEditError("");
    try {
      const res = await fetch(apiUrl(`/api/buyer/reviews/${editTarget._id}`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: editRating,
          comment: trimmed,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update review.");
      }

      setReviews((prev) =>
        prev.map((item) =>
          item._id === editTarget._id
            ? {
                ...item,
                rating: editRating,
                comment: trimmed,
                updatedAt: json.data?.updatedAt || new Date().toISOString(),
              }
            : item
        )
      );
      toast.success("Review updated successfully.");
      setEditTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not update review.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const res = await fetch(apiUrl(`/api/buyer/reviews/${deleteTarget._id}`), {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to delete review.");
      }

      setReviews((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      toast.success("Review deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error((err as Error).message || "Could not delete review.");
    } finally {
      setIsDeleting(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  const latestReviewDate =
    reviews.length > 0 ? formatDate(reviews[0].createdAt) : "No reviews yet";

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">{errorMsg}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            My Reviews
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Manage the feedback you have shared on purchased digital products.
          </p>
        </div>

        <Link
          href="/dashboard/buyer/purchases"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          Review Purchased Products
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Total Reviews
          </p>
          <p className="mt-2 font-jakarta text-2xl font-bold text-brand-ink">
            {reviews.length}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Average Rating Given
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-jakarta text-2xl font-bold text-brand-ink">
              {averageRating}
            </span>
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
          </div>
        </div>
        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Latest Review
          </p>
          <p className="mt-2 font-jakarta text-lg font-bold text-brand-ink">
            {latestReviewDate}
          </p>
        </div>
      </div>

      {/* Empty State or Review Cards */}
      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <MessageSquare className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
            No reviews submitted yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-brand-muted">
            Once you complete a purchase, you can rate and review the product from
            your My Purchases page.
          </p>
          <Link
            href="/dashboard/buyer/purchases"
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
          >
            Go to My Purchases
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-5 shadow-xs transition hover:border-brand-primary/30 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-4">
                {/* Product Thumbnail */}
                <Link
                  href={`/products/${review.productSlug}`}
                  className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-brand-border bg-slate-100 sm:block"
                >
                  {review.productThumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={review.productThumbnail}
                      alt={review.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-brand-muted">
                      Asset
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                      {review.productCategory}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-brand-muted">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(review.createdAt)}
                      {review.updatedAt && review.updatedAt !== review.createdAt
                        ? ` (Edited ${formatDate(review.updatedAt)})`
                        : ""}
                    </span>
                  </div>

                  <Link
                    href={`/products/${review.productSlug}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 font-jakarta text-base font-bold text-brand-ink transition hover:text-brand-primary"
                  >
                    <span className="truncate">{review.productName}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>

                  <div className="mt-2 flex items-center gap-2">
                    <StarDisplay rating={review.rating} />
                    <span className="text-xs font-semibold text-brand-ink">
                      {review.rating}.0 / 5.0
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">
                    {review.comment}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                <button
                  type="button"
                  onClick={() => openEditModal(review)}
                  aria-label={`Edit review for ${review.productName}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-brand-border bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(review)}
                  aria-label={`Delete review for ${review.productName}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit Review Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-review-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) {
              setEditTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="edit-review-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  Edit Review
                </h2>
                <p className="mt-0.5 text-xs text-brand-muted">
                  {editTarget.productName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !isSaving && setEditTarget(null)}
                aria-label="Close edit review modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-brand-muted transition hover:bg-slate-100 hover:text-brand-ink focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-brand-ink">
                  Rating
                </label>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEditRating(star)}
                      aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                      className="rounded-lg p-1.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= editRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-brand-muted">
                    {editRating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-review-comment"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Your Review
                </label>
                <textarea
                  id="edit-review-comment"
                  rows={4}
                  value={editComment}
                  onChange={(e) => {
                    setEditComment(e.target.value);
                    if (editError) setEditError("");
                  }}
                  placeholder="Share your updated feedback..."
                  className="mt-1.5 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
                <div className="mt-1 flex items-center justify-between text-xs">
                  {editError ? (
                    <span className="font-medium text-red-600">{editError}</span>
                  ) : (
                    <span className="text-brand-muted">Minimum 5 characters</span>
                  )}
                  <span className="text-brand-muted">
                    {editComment.trim().length}/500
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setEditTarget(null)}
                  className="inline-flex min-h-11 items-center rounded-xl border border-brand-border px-4 py-2 text-sm font-semibold text-brand-muted transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-60"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Review Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-review-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) {
              setDeleteTarget(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <h2
              id="delete-review-modal-title"
              className="font-jakarta text-lg font-bold text-brand-ink"
            >
              Delete Review?
            </h2>
            <p className="mt-2 text-sm text-brand-muted">
              Are you sure you want to delete your review for{" "}
              <span className="font-semibold text-brand-ink">
                {deleteTarget.productName}
              </span>
              ? You can write a new review later from My Purchases.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-11 items-center rounded-xl border border-brand-border px-4 py-2 text-sm font-semibold text-brand-muted transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-11 items-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
