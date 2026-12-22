"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Download,
  Eye,
  Loader2,
  MessageSquarePlus,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  category: string;
  thumbnail: string;
  fileType: string;
  fileSize: string;
  sellerName: string;
  regularPrice: number;
  paidPrice: number;
}

interface BuyerOrder {
  _id: string;
  orderCode: string;
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
  paymentGateway: string;
  paymentStatus: string;
  orderStatus: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  items: OrderItem[];
}

interface ReviewedInfo {
  rating: number;
  comment: string;
  createdAt: string;
}

export default function BuyerPurchasesClient() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [reviewedMap, setReviewedMap] = useState<Record<string, ReviewedInfo>>(
    {}
  );
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<BuyerOrder | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Review modal state
  const [reviewTarget, setReviewTarget] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchPurchasesData = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/buyer/purchases"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data) {
      throw new Error(json.message || "Failed to load your purchases.");
    }
    return {
      orders: (json.data.orders || []) as BuyerOrder[],
      reviewedMap: (json.data.reviewedMap || {}) as Record<string, ReviewedInfo>,
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPurchasesData(controller.signal)
      .then((data) => {
        setOrders(data.orders);
        setReviewedMap(data.reviewedMap);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch orders.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });
    return () => controller.abort();
  }, [fetchPurchasesData]);

  // Close active modal on Escape key
  useEffect(() => {
    if (!selectedOrder && !reviewTarget) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (reviewTarget) {
          setReviewTarget(null);
        } else {
          setSelectedOrder(null);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrder, reviewTarget]);

  const handleDownload = async (item: OrderItem) => {
    setDownloadingId(item.productId);
    try {
      const res = await fetch(
        apiUrl(`/api/buyer/download/${encodeURIComponent(item.productId)}`),
        { credentials: "include" }
      );

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        toast.error(json.message || "Unable to download this product.");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${item.slug || item.productId}-pixelmart-demo.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(`Downloading ${item.name}`);
    } catch {
      toast.error("Download failed. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  const openReviewModal = (item: OrderItem) => {
    setReviewTarget(item);
    setRating(5);
    setComment("");
    setCommentError("");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;

    const trimmed = comment.trim();
    if (trimmed.length < 5) {
      setCommentError("Please write at least 5 characters for your review.");
      return;
    }
    if (trimmed.length > 500) {
      setCommentError("Review comment cannot exceed 500 characters.");
      return;
    }

    setCommentError("");
    setIsSubmittingReview(true);

    try {
      const res = await fetch(apiUrl("/api/buyer/reviews"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: reviewTarget.productId,
          rating,
          comment: trimmed,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        toast.error(json.message || "Failed to submit review.");
        return;
      }

      toast.success("Review submitted! Thank you for your feedback.");
      setReviewedMap((prev) => ({
        ...prev,
        [reviewTarget.productId]: {
          rating,
          comment: trimmed,
          createdAt: new Date().toISOString(),
        },
      }));
      setReviewTarget(null);
    } catch {
      toast.error("Unable to submit review right now.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-14 animate-pulse rounded-2xl border border-brand-border bg-brand-surface" />
        <div className="h-72 animate-pulse rounded-2xl border border-brand-border bg-brand-surface" />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="rounded-2xl border border-brand-border bg-brand-surface p-8 text-center">
        <p className="text-sm font-medium text-brand-error">{errorMsg}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs">
        <div>
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            My Orders &amp; Downloads
          </h2>
          <p className="text-xs text-brand-muted sm:text-sm">
            View transaction details, download purchased digital files, and
            leave verified reviews.
          </p>
        </div>
        <span className="rounded-full bg-brand-primary-soft px-3.5 py-1 text-xs font-semibold text-brand-primary">
          {orders.length} {orders.length === 1 ? "Order" : "Orders"}
        </span>
      </div>

      {/* Orders Table */}
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-brand-surface p-12 text-center shadow-xs">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <h3 className="font-jakarta text-lg font-bold text-brand-ink">
            No purchases found
          </h3>
          <p className="mt-1 text-sm text-brand-muted">
            Once you purchase a digital product, your orders and download links
            will appear here.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand-primary px-5 text-sm font-semibold text-white hover:bg-brand-primary-hover"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {orders.map((order) => {
              const isPaid = order.paymentStatus === "Paid";
              return (
                <div key={order._id} className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-brand-ink">
                      {order.orderCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isPaid
                            ? "bg-brand-primary-soft text-brand-primary"
                            : "bg-amber-50 text-brand-accent"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          order.orderStatus === "Completed"
                            ? "bg-emerald-50 text-brand-primary-hover"
                            : "bg-slate-100 text-brand-muted"
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-brand-ink">
                    {order.items?.length === 1
                      ? order.items[0].name
                      : `${order.items?.[0]?.name || "Digital Asset"} (+${
                          (order.items?.length || 1) - 1
                        } more)`}
                  </p>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="text-xs text-brand-muted">
                      <span>
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="mx-1.5">-</span>
                      <span className="font-jakarta text-sm font-bold text-brand-ink">
                        ${order.finalAmount.toFixed(2)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-bg px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Details &amp; Files</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-175 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Purchase Date</th>
                  <th className="px-5 py-3.5">Purchased Products</th>
                  <th className="px-5 py-3.5">Total Amount</th>
                  <th className="px-5 py-3.5">Payment Status</th>
                  <th className="px-5 py-3.5">Order Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {orders.map((order) => {
                  const isPaid = order.paymentStatus === "Paid";
                  return (
                    <tr
                      key={order._id}
                      className="transition-colors hover:bg-brand-bg/40"
                    >
                      <td className="px-5 py-4 font-mono text-xs font-bold text-brand-ink">
                        {order.orderCode}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-brand-muted sm:text-sm">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-4 text-xs font-medium text-brand-ink sm:text-sm">
                        {order.items?.length === 1
                          ? order.items[0].name
                          : `${order.items?.[0]?.name || "Digital Asset"} (+${
                              (order.items?.length || 1) - 1
                            } more)`}
                      </td>
                      <td className="px-5 py-4 font-jakarta font-bold text-brand-ink">
                        ${order.finalAmount.toFixed(2)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isPaid
                              ? "bg-brand-primary-soft text-brand-primary"
                              : "bg-amber-50 text-brand-accent"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            order.orderStatus === "Completed"
                              ? "bg-emerald-50 text-brand-primary-hover"
                              : "bg-slate-100 text-brand-muted"
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-bg px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Details &amp; Files</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Details, Download & Review Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-details-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-border bg-brand-surface p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-brand-border pb-4">
              <div>
                <h3
                  id="order-details-title"
                  className="font-jakarta text-lg font-extrabold text-brand-ink"
                >
                  Order {selectedOrder.orderCode}
                </h3>
                <p className="text-xs text-brand-muted">
                  Purchased on{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-brand-muted hover:bg-brand-bg hover:text-brand-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Transaction & Pricing Summary */}
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-brand-border bg-brand-bg/70 p-4 text-xs sm:grid-cols-2 sm:text-sm">
              <div>
                <span className="text-brand-muted">Payment Gateway: </span>
                <span className="font-semibold text-brand-ink">
                  {selectedOrder.paymentGateway}
                </span>
              </div>
              <div>
                <span className="text-brand-muted">Status: </span>
                <span className="font-semibold text-brand-primary">
                  {selectedOrder.paymentStatus} ({selectedOrder.orderStatus})
                </span>
              </div>
              {selectedOrder.transactionId && (
                <div className="sm:col-span-2">
                  <span className="text-brand-muted">Transaction ID: </span>
                  <span className="font-mono text-xs font-semibold text-brand-ink">
                    {selectedOrder.transactionId}
                  </span>
                </div>
              )}
              <div>
                <span className="text-brand-muted">Subtotal: </span>
                <span className="font-semibold text-brand-ink">
                  ${selectedOrder.subtotal.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-brand-muted">Discount: </span>
                <span className="font-semibold text-brand-primary">
                  -${selectedOrder.discountAmount.toFixed(2)}
                </span>
              </div>
              <div className="border-t border-brand-border pt-2 font-bold sm:col-span-2">
                <span className="text-brand-ink">Final Paid Amount: </span>
                <span className="text-brand-primary">
                  ${selectedOrder.finalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Purchased Items with Download & Review */}
            <div className="mt-5 space-y-3">
              <p className="font-jakarta text-sm font-bold text-brand-ink">
                Purchased Products ({selectedOrder.items.length})
              </p>

              {selectedOrder.items.map((item) => {
                const isPaid = selectedOrder.paymentStatus === "Paid";
                const existingReview = reviewedMap[item.productId];

                return (
                  <div
                    key={item.productId}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-bg/50 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-brand-border bg-brand-surface">
                        <Image
                          src={item.thumbnail}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug || item.productId}`}
                          className="block truncate font-jakarta text-sm font-bold text-brand-ink hover:text-brand-primary"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-brand-muted">
                          {item.fileType} - {item.fileSize} - $
                          {item.paidPrice.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {isPaid && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={downloadingId === item.productId}
                          onClick={() => handleDownload(item)}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-primary-hover disabled:opacity-60"
                        >
                          {downloadingId === item.productId ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Download
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>Download</span>
                        </button>

                        {existingReview ? (
                          <span className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-primary-soft px-3 text-xs font-semibold text-brand-primary">
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Reviewed ({existingReview.rating}.0)</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReviewModal(item)}
                            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary"
                          >
                            <MessageSquarePlus
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Add Review</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {reviewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="write-review-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-ink/55 p-4 backdrop-blur-[2px]"
          onClick={() => setReviewTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-brand-border bg-brand-surface p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-3">
              <div>
                <h3
                  id="write-review-title"
                  className="font-jakarta text-lg font-extrabold text-brand-ink"
                >
                  Write a Review
                </h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-brand-muted">
                  {reviewTarget.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                aria-label="Close review modal"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-brand-muted hover:bg-brand-bg hover:text-brand-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
              <div>
                <span className="mb-1.5 block text-sm font-semibold text-brand-ink">
                  Your Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starValue) => (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      aria-label={`Rate ${starValue} out of 5 stars`}
                      className="cursor-pointer rounded-lg p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-brand-primary"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          starValue <= rating
                            ? "fill-brand-accent text-brand-accent"
                            : "fill-brand-border text-brand-border"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-bold text-brand-ink">
                    {rating}.0 / 5.0
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="buyer-review-comment"
                  className="mb-1.5 block text-sm font-semibold text-brand-ink"
                >
                  Your Review <span className="text-brand-error">*</span>
                </label>
                <textarea
                  id="buyer-review-comment"
                  rows={4}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (commentError) setCommentError("");
                  }}
                  placeholder="Share how this digital product helped your project..."
                  className={`w-full rounded-xl border bg-brand-bg p-3 text-sm text-brand-ink placeholder:text-brand-muted/70 focus:bg-brand-surface focus:outline-none ${
                    commentError
                      ? "border-brand-error"
                      : "border-brand-border focus:border-brand-primary"
                  }`}
                />
                {commentError && (
                  <p className="mt-1 text-xs font-medium text-brand-error">
                    {commentError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="h-10 cursor-pointer rounded-xl border border-brand-border bg-brand-surface px-4 text-sm font-semibold text-brand-ink hover:bg-brand-bg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white hover:bg-brand-primary-hover disabled:opacity-70"
                >
                  {isSubmittingReview && (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
