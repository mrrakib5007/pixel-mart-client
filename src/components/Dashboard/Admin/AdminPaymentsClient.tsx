"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Search,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface AdminPaymentRow {
  _id: string;
  transactionId: string;
  orderCode: string;
  buyerName: string;
  buyerEmail: string;
  gateway: string;
  amount: number;
  currency?: string;
  status: string;
  gatewayStatus?: string;
  validatedAt?: string;
  createdAt?: string;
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

export default function AdminPaymentsClient() {
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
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
  const [selectedPayment, setSelectedPayment] =
    useState<AdminPaymentRow | null>(null);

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

    fetch(apiUrl(`/api/admin/payments?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load payments.");
        }
        return json.data;
      })
      .then((data) => {
        setPayments(data.payments || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.counts) setCounts(data.counts);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch payments.");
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
    if (!selectedPayment) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedPayment]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Payment Management
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Audit verified payment gateway transactions without exposing sensitive
            card or token data.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          {counts.Paid} Verified Payments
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

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search Transaction ID..."
            aria-label="Search payments by Transaction ID"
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

      {/* Payments Table */}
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
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <p className="font-jakarta text-lg font-bold text-brand-ink">
            No payment records found
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            Verified gateway transactions will appear here once buyers complete checkout.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {payments.map((pay) => (
              <div key={`${pay._id}-m`} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-brand-ink">
                    {pay.orderCode}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                      pay.status
                    )}`}
                  >
                    {pay.status}
                  </span>
                </div>
                <p className="truncate font-mono text-[11px] text-brand-muted">
                  TX: {pay.transactionId}
                </p>
                <p className="truncate text-xs text-brand-ink">
                  {pay.buyerName} ({pay.buyerEmail})
                </p>
                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-brand-muted">
                  <div>
                    <span className="font-bold text-brand-ink">
                      ${Number(pay.amount || 0).toFixed(2)}
                    </span>
                    <span className="mx-1.5">-</span>
                    <span>{pay.gateway || "Stripe"}</span>
                    <span className="mx-1.5">-</span>
                    <span>{formatDate(pay.validatedAt || pay.createdAt)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPayment(pay)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-205 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-4 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Buyer</th>
                  <th className="px-4 py-3.5">Gateway</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Validated</th>
                  <th className="px-5 py-3.5 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {payments.map((pay) => (
                  <tr key={pay._id} className="transition hover:bg-brand-bg/40">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-brand-ink">
                      <span className="inline-block max-w-36 truncate align-bottom">
                        {pay.transactionId}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-brand-ink">
                      {pay.orderCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-brand-ink">{pay.buyerName}</p>
                      <p className="text-xs text-brand-muted">{pay.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-brand-muted">
                      {pay.gateway || "Stripe"}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-brand-ink">
                      ${Number(pay.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                          pay.status
                        )}`}
                      >
                        {pay.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {formatDate(pay.validatedAt || pay.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(pay)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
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
                Page {page} of {totalPages} ({total} records)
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

      {/* Gateway Audit Modal */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-pay-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h2
                  id="admin-pay-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  Gateway Validation Audit
                </h2>
                <p className="text-xs text-brand-muted">
                  Order {selectedPayment.orderCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close payment audit modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div>
                <dt className="font-semibold text-brand-muted">Transaction ID</dt>
                <dd className="mt-0.5 break-all font-mono font-semibold text-brand-ink">
                  {selectedPayment.transactionId}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="font-semibold text-brand-muted">Gateway</dt>
                  <dd className="mt-0.5 font-semibold text-brand-ink">
                    {selectedPayment.gateway || "Stripe"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-brand-muted">Gateway Status</dt>
                  <dd className="mt-0.5 font-semibold text-brand-ink">
                    {selectedPayment.gatewayStatus || selectedPayment.status}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-brand-muted">Amount</dt>
                  <dd className="mt-0.5 font-bold text-emerald-700">
                    ${Number(selectedPayment.amount || 0).toFixed(2)}{" "}
                    {(selectedPayment.currency || "USD").toUpperCase()}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-brand-muted">Validated At</dt>
                  <dd className="mt-0.5 text-brand-ink">
                    {formatDate(
                      selectedPayment.validatedAt || selectedPayment.createdAt
                    )}
                  </dd>
                </div>
              </div>
              <div>
                <dt className="font-semibold text-brand-muted">Buyer</dt>
                <dd className="mt-0.5 text-brand-ink">
                  {selectedPayment.buyerName} ({selectedPayment.buyerEmail})
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end border-t border-brand-border pt-4">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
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
