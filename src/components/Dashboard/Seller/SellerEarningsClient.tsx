"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  DollarSign,
  Percent,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface EarningsSummary {
  totalPaidItems: number;
  totalGrossSales: number;
  platformCommission: number;
  netEarnings: number;
}

interface MonthlyBreakdownItem {
  key: string;
  label: string;
  sales: number;
  gross: number;
  commission: number;
  netEarnings: number;
}

interface EarningsHistoryItem {
  orderCode: string;
  purchaseDate: string;
  productName: string;
  productSlug: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

interface EarningsResponse {
  summary: EarningsSummary;
  monthlyBreakdown: MonthlyBreakdownItem[];
  history: EarningsHistoryItem[];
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

export default function SellerEarningsClient() {
  const [data, setData] = useState<EarningsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchEarnings = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/seller/earnings"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data) {
      throw new Error(json.message || "Failed to load earnings.");
    }
    return json.data as EarningsResponse;
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchEarnings(controller.signal)
      .then((resData) => {
        setData(resData);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch earnings.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [fetchEarnings]);

  const handleRetry = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const resData = await fetchEarnings();
      setData(resData);
    } catch (err) {
      setErrorMsg((err as Error).message || "Unable to fetch earnings.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">
          {errorMsg || "Unable to load earnings."}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover"
        >
          Retry
        </button>
      </div>
    );
  }

  const { summary, monthlyBreakdown, history } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
        <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
          Earnings & Commission
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Transparent 90/10 revenue split calculated from verified paid orders.
        </p>
      </div>

      {/* 3 Primary Earnings Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Total Gross Sales
            </span>
            <TrendingUp className="h-4 w-4 text-brand-secondary" aria-hidden="true" />
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-brand-ink">
            ${summary.totalGrossSales.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            Across {summary.totalPaidItems} paid item{summary.totalPaidItems === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Platform Commission (10%)
            </span>
            <Percent className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-amber-700">
            ${summary.platformCommission.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            10% marketplace fee per sale
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Estimated Net Earnings (90%)
            </span>
            <Wallet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-jakarta text-2xl font-bold text-emerald-700">
            ${summary.netEarnings.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            Your 90% creator share
          </p>
        </div>
      </div>

      {/* Monthly Summary */}
      <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              Monthly Earnings Breakdown
            </h2>
            <p className="text-xs text-brand-muted">
              Last 6 months of gross sales, 10% fee, and 90% net payout
            </p>
          </div>
          <Calendar className="h-4 w-4 text-brand-primary" aria-hidden="true" />
        </div>

        {/* Mobile Card View */}
        <div className="mt-4 space-y-3 md:hidden">
          {monthlyBreakdown.map((m) => (
            <div
              key={`${m.key}-m`}
              className="rounded-xl border border-brand-border bg-brand-bg/40 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-brand-ink">{m.label}</span>
                <span className="text-xs text-brand-muted">{m.sales} sold</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-[10px] text-brand-muted">Gross</p>
                  <p className="font-semibold text-brand-ink">${m.gross.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-brand-muted">Fee (10%)</p>
                  <p className="font-semibold text-amber-700">
                    -${m.commission.toFixed(2)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-brand-muted">Net (90%)</p>
                  <p className="font-bold text-emerald-700">
                    ${m.netEarnings.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-150 text-left text-sm">
            <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
              <tr>
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3">Paid Units</th>
                <th className="px-4 py-3">Gross Sales</th>
                <th className="px-4 py-3">Commission (10%)</th>
                <th className="px-4 py-3 text-right">Net Earnings (90%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/80">
              {monthlyBreakdown.map((m) => (
                <tr key={m.key}>
                  <td className="px-4 py-3 font-semibold text-brand-ink">
                    {m.label}
                  </td>
                  <td className="px-4 py-3 text-brand-muted">{m.sales}</td>
                  <td className="px-4 py-3 font-medium text-brand-ink">
                    ${m.gross.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-amber-700">
                    -${m.commission.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">
                    ${m.netEarnings.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Verified Earnings History */}
      <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              Verified Earnings History
            </h2>
            <p className="text-xs text-brand-muted">
              Recent paid transactions credited to your store
            </p>
          </div>
          <DollarSign className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        </div>

        {history.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-brand-border p-6 text-center text-sm text-brand-muted">
            No verified earnings recorded yet.
          </p>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="mt-4 space-y-3 md:hidden">
              {history.map((item, idx) => (
                <div
                  key={`${item.orderCode}-hm-${idx}`}
                  className="rounded-xl border border-brand-border bg-brand-bg/40 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-brand-ink">
                      {item.orderCode}
                    </span>
                    <span className="text-brand-muted">
                      {formatDate(item.purchaseDate)}
                    </span>
                  </div>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="mt-1 block truncate text-sm font-semibold text-brand-ink hover:text-brand-primary"
                  >
                    {item.productName}
                  </Link>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-[10px] text-brand-muted">Gross</p>
                      <p className="font-semibold text-brand-ink">
                        ${item.grossSale.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-brand-muted">Fee (10%)</p>
                      <p className="font-semibold text-amber-700">
                        -${item.commission.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-brand-muted">Net (90%)</p>
                      <p className="font-bold text-emerald-700">
                        ${item.netEarnings.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full min-w-170 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Gross</th>
                  <th className="px-4 py-3">Fee (10%)</th>
                  <th className="px-4 py-3 text-right">Net (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {history.map((item, idx) => (
                  <tr key={`${item.orderCode}-${idx}`}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-ink">
                      {item.orderCode}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="font-semibold text-brand-ink hover:text-brand-primary hover:underline"
                      >
                        {item.productName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs text-brand-muted">
                      {formatDate(item.purchaseDate)}
                    </td>
                    <td className="px-4 py-3 font-medium text-brand-ink">
                      ${item.grossSale.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-amber-700">
                      -${item.commission.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700">
                      ${item.netEarnings.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>
    </div>
  );
}
