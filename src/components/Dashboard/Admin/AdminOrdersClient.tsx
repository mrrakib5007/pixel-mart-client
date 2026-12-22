"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Search,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface OrderItemRow {
  productId: string;
  name: string;
  sellerName?: string;
  paidPrice?: number;
  regularPrice?: number;
  quantity?: number;
}

interface AdminOrderRow {
  _id: string;
  orderCode: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItemRow[];
  subtotal: number;
  discountAmount: number;
  finalAmount: number;
  paymentStatus: "Paid" | "Pending" | "Failed" | "Cancelled";
  orderStatus: string;
  paymentGateway?: string;
  stripeSessionId?: string;
  createdAt: string;
}

interface StatusCounts {
  All: number;
  Paid: number;
  Pending: number;
  Failed: number;
  Cancelled: number;
}

const STATUS_TABS: Array<"All" | "Paid" | "Pending" | "Failed" | "Cancelled"> = [
  "All",
  "Paid",
  "Pending",
  "Failed",
  "Cancelled",
];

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
  if (status === "Paid") return "bg-emerald-50 text-emerald-700";
  if (status === "Pending") return "bg-amber-50 text-amber-700";
  return "bg-red-50 text-red-700";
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

export default function AdminOrdersClient() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [counts, setCounts] = useState<StatusCounts>({
    All: 0,
    Paid: 0,
    Pending: 0,
    Failed: 0,
    Cancelled: 0,
  });
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Paid" | "Pending" | "Failed" | "Cancelled"
  >("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);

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

    fetch(apiUrl(`/api/admin/orders?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load orders.");
        }
        return json.data;
      })
      .then((data) => {
        setOrders(data.orders || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.counts) setCounts(data.counts);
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
  }, [statusFilter, debouncedSearch, page, refreshTick]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!selectedOrder) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedOrder]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Monitor marketplace orders and buyer purchases (payment status is
            gateway-verified only).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-brand-primary-soft px-4 py-2 text-xs font-semibold text-brand-primary">
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          {counts.All} Total Orders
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
            placeholder="Search Order ID or Buyer Email..."
            aria-label="Search orders by Order ID or Buyer Email"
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

      {/* Orders Table */}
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
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <p className="font-jakarta text-lg font-bold text-brand-ink">
            No orders found
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            No orders match your current filter or search query.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {orders.map((ord) => (
              <div key={`${ord._id}-m`} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-brand-ink">
                    {ord.orderCode}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                      ord.paymentStatus
                    )}`}
                  >
                    {ord.paymentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-brand-ink">
                    {ord.buyerName}
                  </p>
                  <p className="truncate text-xs text-brand-muted">
                    {ord.buyerEmail}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-brand-muted">
                  <div>
                    <span className="font-bold text-brand-ink">
                      ${Number(ord.finalAmount || 0).toFixed(2)}
                    </span>
                    <span className="mx-1.5">-</span>
                    <span>
                      {ord.items?.length || 0}{" "}
                      {(ord.items?.length || 0) === 1 ? "item" : "items"}
                    </span>
                    <span className="mx-1.5">-</span>
                    <span>{formatDate(ord.createdAt)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(ord)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-195 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Products</th>
                  <th className="px-4 py-3.5">Total Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Order Date</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {orders.map((ord) => (
                  <tr key={ord._id} className="transition hover:bg-brand-bg/40">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-brand-ink">
                      {ord.orderCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-brand-ink">{ord.buyerName}</p>
                      <p className="text-xs text-brand-muted">{ord.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {ord.items?.length || 0}{" "}
                      {(ord.items?.length || 0) === 1 ? "item" : "items"}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-brand-ink">
                      ${Number(ord.finalAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                          ord.paymentStatus
                        )}`}
                      >
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {formatDate(ord.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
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
                Page {page} of {totalPages} ({total} orders)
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-order-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h2
                  id="admin-order-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  Order {selectedOrder.orderCode}
                </h2>
                <p className="text-xs text-brand-muted">
                  {selectedOrder.buyerName} ({selectedOrder.buyerEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-brand-bg p-3 text-xs">
                <div>
                  <span className="text-brand-muted">Payment Status: </span>
                  <span className="font-bold text-brand-ink">
                    {selectedOrder.paymentStatus}
                  </span>
                </div>
                <div>
                  <span className="text-brand-muted">Gateway: </span>
                  <span className="font-semibold text-brand-ink">
                    {selectedOrder.paymentGateway || "Stripe"}
                  </span>
                </div>
                <div>
                  <span className="text-brand-muted">Order Date: </span>
                  <span className="font-semibold text-brand-ink">
                    {formatDate(selectedOrder.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-brand-muted">Total Paid: </span>
                  <span className="font-bold text-emerald-700">
                    ${Number(selectedOrder.finalAmount || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                  Purchased Items
                </p>
                {(selectedOrder.items || []).map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-brand-border p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-brand-ink">{item.name}</p>
                      <p className="text-brand-muted">
                        Seller: {item.sellerName || "Creator"}
                      </p>
                    </div>
                    <span className="font-bold text-brand-ink">
                      ${Number(item.paidPrice ?? item.regularPrice ?? 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-brand-border pt-4">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="inline-flex min-h-10 items-center rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
