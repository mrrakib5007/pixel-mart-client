"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Percent,
  Search,
  ShoppingBag,
  TrendingUp,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface SellerSaleRow {
  orderId: string;
  orderCode: string;
  purchaseDate: string;
  productId: string;
  productName: string;
  productSlug: string;
  productThumbnail: string | null;
  quantity: number;
  unitPrice: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

interface SalesSummary {
  totalUnitsSold: number;
  totalGrossSales: number;
  totalCommission: number;
  totalNetEarnings: number;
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

export default function SellerSalesClient() {
  const [sales, setSales] = useState<SellerSaleRow[]>([]);
  const [summary, setSummary] = useState<SalesSummary>({
    totalUnitsSold: 0,
    totalGrossSales: 0,
    totalCommission: 0,
    totalNetEarnings: 0,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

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
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    fetch(apiUrl(`/api/seller/sales?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load sales.");
        }
        return json.data;
      })
      .then((data) => {
        setSales(data.sales || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.summary) setSummary(data.summary);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch sales.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedSearch, page, refreshTick]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Sales History
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Verified paid order items for your digital products with 10% commission breakdown.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search Order ID or product..."
            aria-label="Search sales by Order ID or product"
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Units Sold
            </span>
            <ShoppingBag className="h-4 w-4 text-brand-primary" aria-hidden="true" />
          </div>
          <p className="mt-2 font-jakarta text-2xl font-bold text-brand-ink">
            {summary.totalUnitsSold}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Gross Sales
            </span>
            <TrendingUp className="h-4 w-4 text-brand-secondary" aria-hidden="true" />
          </div>
          <p className="mt-2 font-jakarta text-2xl font-bold text-brand-ink">
            ${summary.totalGrossSales.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Platform Fee (10%)
            </span>
            <Percent className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-jakarta text-2xl font-bold text-brand-ink">
            ${summary.totalCommission.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Net Earnings (90%)
            </span>
            <DollarSign className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-jakarta text-2xl font-bold text-emerald-700">
            ${summary.totalNetEarnings.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Sales Table */}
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
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            Retry
          </button>
        </div>
      ) : sales.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <TrendingUp className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
            No paid sales yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-brand-muted">
            {debouncedSearch
              ? "No matching orders found for your search."
              : "When buyers purchase your products, verified sales will appear here."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {sales.map((row, idx) => (
              <div key={`${row.orderCode}-${row.productId}-m-${idx}`} className="space-y-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-brand-ink">
                    {row.orderCode}
                  </span>
                  <span className="text-xs text-brand-muted">
                    {formatDate(row.purchaseDate)}
                  </span>
                </div>
                <Link
                  href={`/products/${row.productSlug}`}
                  className="block truncate text-sm font-semibold text-brand-ink hover:text-brand-primary"
                >
                  {row.productName}
                </Link>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-brand-bg p-2.5 text-xs">
                  <div>
                    <p className="text-[10px] text-brand-muted">Gross (x{row.quantity})</p>
                    <p className="font-semibold text-brand-ink">
                      ${row.grossSale.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-brand-muted">Fee (10%)</p>
                    <p className="font-semibold text-amber-700">
                      -${row.commission.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-brand-muted">Net (90%)</p>
                    <p className="font-bold text-emerald-700">
                      ${row.netEarnings.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Purchase Date</th>
                  <th className="px-4 py-3.5">Qty</th>
                  <th className="px-4 py-3.5">Gross Sale</th>
                  <th className="px-4 py-3.5">Commission (10%)</th>
                  <th className="px-5 py-3.5 text-right">Net Earnings (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {sales.map((row, idx) => (
                  <tr
                    key={`${row.orderCode}-${row.productId}-${idx}`}
                    className="transition hover:bg-brand-bg/40"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-brand-ink">
                      {row.orderCode}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/products/${row.productSlug}`}
                        className="font-semibold text-brand-ink hover:text-brand-primary hover:underline"
                      >
                        {row.productName}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {formatDate(row.purchaseDate)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-brand-ink">
                      {row.quantity}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-brand-ink">
                      ${row.grossSale.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-amber-700">
                      -${row.commission.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-700">
                      ${row.netEarnings.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 text-xs text-brand-muted">
              <span>
                Page {page} of {totalPages} ({total} sales)
              </span>
              <div className="flex items-center gap-2">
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
    </div>
  );
}
