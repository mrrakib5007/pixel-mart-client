"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Archive,
  ArchiveRestore,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Package,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface AdminProductRow {
  _id: string;
  name: string;
  slug: string;
  sellerName: string;
  category: string;
  shortDescription?: string;
  thumbnail: string | null;
  price: number;
  discountPrice: number | null;
  fileType?: string;
  fileSize?: string;
  status: "Pending" | "Approved" | "Rejected" | "Archived";
  rejectionReason?: string | null;
  totalSales: number;
  createdAt: string;
}

interface StatusCounts {
  All: number;
  Pending: number;
  Approved: number;
  Rejected: number;
  Archived: number;
}

const STATUS_TABS: Array<
  "All" | "Pending" | "Approved" | "Rejected" | "Archived"
> = ["All", "Pending", "Approved", "Rejected", "Archived"];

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

function getStatusBadgeClass(status: string): string {
  if (status === "Approved") return "bg-emerald-50 text-emerald-700";
  if (status === "Pending") return "bg-amber-50 text-amber-700";
  if (status === "Rejected") return "bg-red-50 text-red-700";
  return "bg-slate-100 text-slate-600";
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

export default function AdminProductsClient() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [counts, setCounts] = useState<StatusCounts>({
    All: 0,
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Archived: 0,
  });
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Pending" | "Approved" | "Rejected" | "Archived"
  >("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Modals
  const [viewProduct, setViewProduct] = useState<AdminProductRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminProductRow | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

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
      status: statusFilter,
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    fetch(apiUrl(`/api/admin/products?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load products.");
        }
        return json.data;
      })
      .then((data) => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.counts) setCounts(data.counts);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch products.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [statusFilter, debouncedSearch, page, refreshTick]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!viewProduct && !rejectTarget && !deleteTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [viewProduct, rejectTarget, deleteTarget]);

  const handleStatusAction = async (
    productId: string,
    action: "Approve" | "Reject" | "Archive" | "Restore",
    reason?: string
  ) => {
    if (action === "Reject" && (!reason || reason.trim().length < 5)) {
      setReasonError("Please provide a rejection reason (at least 5 characters).");
      return;
    }

    setBusyId(productId);
    setReasonError("");
    try {
      const res = await fetch(
        apiUrl(`/api/admin/products/${productId}/status`),
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            ...(action === "Reject" ? { rejectionReason: reason?.trim() } : {}),
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update product status.");
      }
      toast.success(json.message || "Product status updated.");
      setRejectTarget(null);
      setViewProduct(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      const res = await fetch(
        apiUrl(`/api/admin/products/${deleteTarget._id}`),
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to delete product.");
      }
      toast.success("Product deleted.");
      setDeleteTarget(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Could not delete product.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Review, approve, reject, archive, or remove marketplace listings.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
          <Package className="h-4 w-4" aria-hidden="true" />
          {counts.Pending} Pending Approval
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setIsLoading(true);
                setStatusFilter(tab);
                setPage(1);
              }}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                statusFilter === tab
                  ? "bg-brand-primary text-white"
                  : "bg-brand-bg text-brand-muted hover:text-brand-ink"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  statusFilter === tab
                    ? "bg-white/20 text-white"
                    : "bg-slate-200/70 text-brand-ink"
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search product or seller..."
            aria-label="Search products"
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

      {/* Table */}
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
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <p className="font-jakarta text-lg font-bold text-brand-ink">
            No products found
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            Try adjusting your status filter or search query.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {products.map((prod) => {
              const displayPrice =
                prod.discountPrice && prod.discountPrice < prod.price
                  ? prod.discountPrice
                  : prod.price;
              const isArchived = prod.status === "Archived";
              const isBusy = busyId === prod._id;

              return (
                <div key={`${prod._id}-m`} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-slate-100">
                      {prod.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={prod.thumbnail}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-bold text-brand-ink">
                          {prod.name}
                        </p>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            prod.status
                          )}`}
                        >
                          {prod.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-brand-muted">
                        {prod.sellerName} - {prod.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-brand-muted">
                    <span className="font-bold text-brand-ink">
                      ${displayPrice}
                    </span>
                    <span>{formatDate(prod.createdAt)}</span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewProduct(prod)}
                      aria-label={`View ${prod.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    {prod.status !== "Approved" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatusAction(prod._id, "Approve")}
                        aria-label={`Approve ${prod.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}
                    {prod.status !== "Rejected" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setRejectTarget(prod);
                          setRejectionReason("");
                          setReasonError("");
                        }}
                        aria-label={`Reject ${prod.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleStatusAction(
                          prod._id,
                          isArchived ? "Restore" : "Archive"
                        )
                      }
                      aria-label={
                        isArchived
                          ? `Restore ${prod.name}`
                          : `Archive ${prod.name}`
                      }
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-50"
                    >
                      {isArchived ? (
                        <ArchiveRestore className="h-4 w-4" />
                      ) : (
                        <Archive className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeleteTarget(prod)}
                      aria-label={`Delete ${prod.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-205 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Product Name</th>
                  <th className="px-4 py-3.5">Seller</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {products.map((prod) => {
                  const displayPrice =
                    prod.discountPrice && prod.discountPrice < prod.price
                      ? prod.discountPrice
                      : prod.price;
                  const isArchived = prod.status === "Archived";
                  const isBusy = busyId === prod._id;

                  return (
                    <tr key={prod._id} className="transition hover:bg-brand-bg/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-slate-100">
                            {prod.thumbnail ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={prod.thumbnail}
                                alt={prod.name}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <span className="max-w-48 truncate font-semibold text-brand-ink">
                            {prod.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-brand-ink">
                        {prod.sellerName}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {prod.category}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-brand-ink">
                        ${displayPrice}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                            prod.status
                          )}`}
                        >
                          {prod.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {formatDate(prod.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewProduct(prod)}
                            title="View product details"
                            aria-label={`View ${prod.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {prod.status !== "Approved" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStatusAction(prod._id, "Approve")}
                              title="Approve product"
                              aria-label={`Approve ${prod.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}

                          {prod.status !== "Rejected" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                setRejectTarget(prod);
                                setRejectionReason("");
                                setReasonError("");
                              }}
                              title="Reject product"
                              aria-label={`Reject ${prod.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleStatusAction(
                                prod._id,
                                isArchived ? "Restore" : "Archive"
                              )
                            }
                            title={isArchived ? "Restore product" : "Archive product"}
                            aria-label={
                              isArchived
                                ? `Restore ${prod.name}`
                                : `Archive ${prod.name}`
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                          >
                            {isArchived ? (
                              <ArchiveRestore className="h-4 w-4" />
                            ) : (
                              <Archive className="h-4 w-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(prod)}
                            title="Delete product"
                            aria-label={`Delete ${prod.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 text-xs text-brand-muted">
              <span>
                Page {page} of {totalPages} ({total} products)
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

      {/* View Product Modal */}
      {viewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-prod-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h2
                  id="view-prod-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  {viewProduct.name}
                </h2>
                <p className="text-xs text-brand-muted">
                  by {viewProduct.sellerName} - {viewProduct.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewProduct(null)}
                aria-label="Close product modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              {viewProduct.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={viewProduct.thumbnail}
                  alt={viewProduct.name}
                  className="h-44 w-full rounded-xl border border-brand-border object-cover"
                />
              )}
              <p className="text-xs leading-relaxed text-brand-muted">
                {viewProduct.shortDescription || "No short description."}
              </p>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-brand-bg p-3 text-xs">
                <div>
                  <span className="text-brand-muted">Price: </span>
                  <span className="font-bold text-brand-ink">
                    ${viewProduct.discountPrice || viewProduct.price}
                  </span>
                </div>
                <div>
                  <span className="text-brand-muted">File: </span>
                  <span className="font-semibold text-brand-ink">
                    {viewProduct.fileType || "-"} ({viewProduct.fileSize || "-"})
                  </span>
                </div>
              </div>
              {viewProduct.status === "Rejected" && viewProduct.rejectionReason && (
                <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  <strong>Rejection Reason:</strong> {viewProduct.rejectionReason}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-brand-border pt-4">
              <Link
                href={`/products/${viewProduct.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
              >
                Open Public Page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setViewProduct(null)}
                className="inline-flex min-h-10 items-center rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Product Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-prod-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <h2
              id="reject-prod-modal-title"
              className="font-jakarta text-lg font-bold text-brand-ink"
            >
              Reject Product
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Provide a clear reason for rejecting{" "}
              <span className="font-semibold text-brand-ink">
                {rejectTarget.name}
              </span>
              . This will be shown to the Seller.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => {
                setRejectionReason(e.target.value);
                if (reasonError) setReasonError("");
              }}
              placeholder="Explain what needs to be fixed..."
              className="mt-4 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            />
            {reasonError && (
              <p className="mt-1 text-xs font-medium text-red-600">{reasonError}</p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={busyId === rejectTarget._id}
                onClick={() => setRejectTarget(null)}
                className="inline-flex min-h-10 items-center rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === rejectTarget._id}
                onClick={() =>
                  handleStatusAction(rejectTarget._id, "Reject", rejectionReason)
                }
                className="inline-flex min-h-10 items-center rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === rejectTarget._id ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Product Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-admin-prod-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <h2
              id="delete-admin-prod-title"
              className="font-jakarta text-lg font-bold text-brand-ink"
            >
              Delete Product?
            </h2>
            <p className="mt-2 text-sm text-brand-muted">
              Permanently delete{" "}
              <span className="font-semibold text-brand-ink">
                {deleteTarget.name}
              </span>
              ?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-10 items-center rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-10 items-center rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {busyId === deleteTarget._id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
