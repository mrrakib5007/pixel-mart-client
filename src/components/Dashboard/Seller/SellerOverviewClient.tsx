"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Star,
  XCircle,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface SellerStats {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  totalSales: number;
  grossRevenue: number;
  estimatedEarnings: number;
  averageRating: number;
}

interface MonthlyStat {
  key: string;
  label: string;
  sales: number;
  gross: number;
  earnings: number;
}

interface BestSellingProduct {
  _id: string;
  name: string;
  slug: string;
  category: string;
  thumbnail: string | null;
  price: number;
  discountPrice: number | null;
  status: string;
  totalSales: number;
  rating: number;
  totalReviews: number;
}

interface SellerOverviewData {
  stats: SellerStats;
  monthlyStats: MonthlyStat[];
  bestSellingProducts: BestSellingProduct[];
}

export default function SellerOverviewClient() {
  const [data, setData] = useState<SellerOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOverview = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/seller/overview"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data) {
      throw new Error(json.message || "Failed to load seller overview.");
    }
    return json.data as SellerOverviewData;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchOverview(controller.signal)
      .then((resData) => {
        setData(resData);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch seller stats.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [fetchOverview]);

  const handleRetry = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const resData = await fetchOverview();
      setData(resData);
    } catch (err) {
      setErrorMsg((err as Error).message || "Unable to fetch seller stats.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200/70 lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200/70 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">
          {errorMsg || "Unable to load seller overview."}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats, monthlyStats, bestSellingProducts } = data;
  const maxEarnings = Math.max(...monthlyStats.map((m) => m.earnings), 1);
  const hasAnyMonthlyOrders = monthlyStats.some((m) => m.sales > 0 || m.earnings > 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Seller Overview
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Monitor your listed products, verified sales, and 90% net creator earnings.
          </p>
        </div>

        <Link
          href="/dashboard/seller/products"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          Manage My Products
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Total Products
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-brand-ink">
            {stats.totalProducts}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {stats.approvedProducts} Approved
            </span>
            <span className="inline-flex items-center gap-1 text-amber-700">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {stats.pendingProducts} Pending
            </span>
            {stats.rejectedProducts > 0 && (
              <span className="inline-flex items-center gap-1 text-red-600">
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {stats.rejectedProducts} Rejected
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Verified Sales
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-brand-secondary">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-brand-ink">
            {stats.totalSales}
          </p>
          <p className="mt-2 text-xs text-brand-muted">
            Gross Volume: ${stats.grossRevenue.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Estimated Earnings
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <DollarSign className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-brand-ink">
            ${stats.estimatedEarnings.toFixed(2)}
          </p>
          <p className="mt-2 text-xs text-brand-muted">
            90% creator share (10% platform fee)
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Average Rating
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-brand-ink">
            {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : "0.0"}
          </p>
          <p className="mt-2 text-xs text-brand-muted">
            Across reviewed products
          </p>
        </div>
      </div>

      {/* Charts & Best Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Sales & Earnings Chart */}
        <section
          aria-label="Monthly sales and earnings chart"
          className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                Monthly Sales & Earnings
              </h2>
              <p className="text-xs text-brand-muted">
                Last 6 months of verified paid orders (net 90% earnings)
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-6">
            {!hasAnyMonthlyOrders ? (
              <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-bg/60 p-6 text-center">
                <BarChart3 className="h-8 w-8 text-slate-300" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-brand-ink">
                  No paid orders recorded yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-brand-muted">
                  Your monthly earnings chart will populate automatically as buyers
                  purchase your products.
                </p>
              </div>
            ) : (
              <div className="grid h-60 grid-cols-6 items-end gap-3 rounded-xl border border-brand-border/70 bg-brand-bg/40 p-4 pt-8">
                {monthlyStats.map((month) => {
                  const heightPct = Math.max(
                    month.earnings > 0 ? Math.round((month.earnings / maxEarnings) * 100) : 4,
                    4
                  );
                  return (
                    <div
                      key={month.key}
                      className="flex h-full flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[11px] font-semibold text-brand-ink">
                        ${month.earnings.toFixed(0)}
                      </span>
                      <div className="flex w-full max-w-10 flex-1 items-end justify-center">
                        <div
                          style={{ height: `${heightPct}%` }}
                          title={`${month.label}: ${month.sales} sales, $${month.earnings.toFixed(2)} earnings`}
                          className={`w-full rounded-t-lg transition-all ${
                            month.earnings > 0
                              ? "bg-brand-primary hover:bg-brand-primary-hover"
                              : "bg-slate-200"
                          }`}
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-[11px] font-semibold text-brand-muted">
                          {month.label}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {month.sales} sold
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Best Selling Products */}
        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                Best-Selling Products
              </h2>
              <p className="text-xs text-brand-muted">
                Top listings ranked by total sales
              </p>
            </div>
            <Link
              href="/dashboard/seller/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {bestSellingProducts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-brand-border p-6 text-center text-xs text-brand-muted">
                No products found in your store yet.
              </div>
            ) : (
              bestSellingProducts.map((product) => {
                const effectivePrice =
                  product.discountPrice && product.discountPrice < product.price
                    ? product.discountPrice
                    : product.price;
                return (
                  <Link
                    key={product._id}
                    href={`/products/${product.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-brand-border/80 p-3 transition hover:border-brand-primary/40 hover:bg-brand-bg/50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-slate-100">
                        {product.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                            Asset
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-brand-ink">
                          {product.name}
                        </p>
                        <p className="text-xs text-brand-muted">
                          {product.category} - ${effectivePrice}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-bold text-brand-ink">
                        {product.totalSales || 0} sales
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-brand-muted">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {product.rating > 0 ? product.rating.toFixed(1) : "0.0"}
                      </p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
