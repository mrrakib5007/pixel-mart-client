"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  DollarSign,
  Download,
  ExternalLink,
  MessageSquare,
  Package,
  ShoppingBag,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface OverviewStats {
  totalPurchases: number;
  totalAmountSpent: number;
  downloadableProducts: number;
  totalReviews: number;
}

interface RecentPurchase {
  _id: string;
  orderCode: string;
  finalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: { productId: string; name: string }[];
}

interface RecentDownload {
  orderCode: string;
  purchasedAt: string;
  productId: string;
  slug: string;
  name: string;
  category: string;
  thumbnail: string;
  fileType: string;
  fileSize: string;
}

interface OverviewPayload {
  stats: OverviewStats;
  recentPurchases: RecentPurchase[];
  recentDownloads: RecentDownload[];
}

export default function BuyerOverviewClient() {
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOverview() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(apiUrl("/api/buyer/overview"), {
          credentials: "include",
          signal: controller.signal,
        });
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load buyer overview.");
        }
        setData(json.data);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg(
            (err as Error).message || "Unable to fetch dashboard overview."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadOverview();
    return () => controller.abort();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-brand-border bg-brand-surface"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-brand-border bg-brand-surface xl:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl border border-brand-border bg-brand-surface xl:col-span-5" />
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="rounded-2xl border border-brand-border bg-brand-surface p-8 text-center">
        <p className="text-sm font-medium text-brand-error">
          {errorMsg || "Unable to load dashboard data."}
        </p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Purchases",
      value: String(data.stats.totalPurchases),
      icon: ShoppingBag,
      tone: "bg-brand-primary-soft text-brand-primary",
    },
    {
      label: "Total Amount Spent",
      value: `$${data.stats.totalAmountSpent.toFixed(2)}`,
      icon: DollarSign,
      tone: "bg-teal-50 text-brand-secondary",
    },
    {
      label: "Downloadable Products",
      value: String(data.stats.downloadableProducts),
      icon: Download,
      tone: "bg-emerald-50 text-brand-primary-hover",
    },
    {
      label: "Total Reviews",
      value: String(data.stats.totalReviews),
      icon: MessageSquare,
      tone: "bg-amber-50 text-brand-accent",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stat Cards */}
      <section
        aria-label="Buyer statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs"
            >
              <div>
                <p className="text-xs font-medium text-brand-muted">
                  {card.label}
                </p>
                <p className="mt-1.5 font-jakarta text-2xl font-extrabold text-brand-ink">
                  {card.value}
                </p>
              </div>
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          );
        })}
      </section>

      {/* Recent Purchases & Recently Accessed Downloads */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Purchases */}
        <section className="rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs sm:p-6 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-jakarta text-base font-bold text-brand-ink sm:text-lg">
                Recent Purchases
              </h2>
              <p className="text-xs text-brand-muted">
                Your latest verified orders on PixelMart.
              </p>
            </div>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:text-brand-primary-hover"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {data.recentPurchases.length === 0 ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-bg/50 px-4 py-10 text-center">
              <p className="text-sm font-medium text-brand-muted">
                You have not completed any purchases yet.
              </p>
              <Link
                href="/products"
                className="mt-3 inline-flex h-9 items-center rounded-lg bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="space-y-3 md:hidden">
                {data.recentPurchases.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-xl border border-brand-border bg-brand-bg/40 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-brand-ink">
                        {order.orderCode}
                      </span>
                      <span className="inline-block rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                        {order.paymentStatus}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-sm font-semibold text-brand-ink">
                      {order.items?.length === 1
                        ? order.items[0].name
                        : `${order.items?.[0]?.name || "Digital Asset"} +${
                            (order.items?.length || 1) - 1
                          }`}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-brand-muted">
                      <span>
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="font-bold text-brand-ink">
                        ${order.finalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-125 text-left text-sm">
                  <thead>
                    <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-wider text-brand-muted">
                      <th className="py-2.5 pr-3">Order ID</th>
                      <th className="py-2.5 pr-3">Products</th>
                      <th className="py-2.5 pr-3">Date</th>
                      <th className="py-2.5 pr-3">Amount</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border/70">
                    {data.recentPurchases.map((order) => (
                      <tr key={order._id} className="text-xs sm:text-sm">
                        <td className="py-3 pr-3 font-mono text-xs font-semibold text-brand-ink">
                          {order.orderCode}
                        </td>
                        <td className="py-3 pr-3 text-brand-ink">
                          {order.items?.length === 1
                            ? order.items[0].name
                            : `${order.items?.[0]?.name || "Digital Asset"} +${
                                (order.items?.length || 1) - 1
                              }`}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap text-brand-muted">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3 pr-3 font-semibold text-brand-ink">
                          ${order.finalAmount.toFixed(2)}
                        </td>
                        <td className="py-3 text-right">
                          <span className="inline-block rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                            {order.paymentStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* Recently Accessed Downloads */}
        <section className="rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs sm:p-6 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-jakarta text-base font-bold text-brand-ink sm:text-lg">
                Recent Downloads
              </h2>
              <p className="text-xs text-brand-muted">
                Quick access to your purchased files.
              </p>
            </div>
          </div>

          {data.recentDownloads.length === 0 ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-bg/50 px-4 py-10 text-center">
              <Package
                className="mx-auto mb-2 h-6 w-6 text-brand-muted"
                aria-hidden="true"
              />
              <p className="text-sm text-brand-muted">
                No downloadable products unlocked yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentDownloads.map((item, idx) => (
                <div
                  key={`${item.orderCode}-${item.productId}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-bg/60 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-brand-surface">
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-brand-ink">
                        {item.name}
                      </p>
                      <p className="text-xs text-brand-muted">
                        {item.fileType} - {item.fileSize}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    aria-label={`Open ${item.name}`}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface px-3 text-xs font-semibold text-brand-primary transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
