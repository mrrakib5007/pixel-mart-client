"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  DollarSign,
  FileText,
  Package,
  ShoppingCart,
  Tag,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalAdmins: number;
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  pendingSellerApplications: number;
  pendingApprovals: number;
  totalOrders: number;
  paidOrders: number;
  verifiedGrossRevenue: number;
  platformCommission?: number;
}

interface MonthlyRevenuePoint {
  key: string;
  label: string;
  orders: number;
  revenue: number;
}

interface MonthlyRegistrationPoint {
  key: string;
  label: string;
  users: number;
}

interface CategoryDistributionItem {
  category: string;
  count: number;
}

interface AdminOverviewData {
  stats: AdminStats;
  monthlyRevenue: MonthlyRevenuePoint[];
  monthlyRegistrations: MonthlyRegistrationPoint[];
  categoryDistribution: CategoryDistributionItem[];
}

const DONUT_COLORS = [
  "#059669",
  "#f97316",
  "#0d9488",
  "#eab308",
  "#ec4899",
  "#0284c7",
  "#65a30d",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
];

// Build smooth SVG cubic Bezier path for area/line chart
function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function getNiceMax(rawMax: number, minStep = 4): number {
  if (rawMax <= 0) return minStep;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / magnitude;
  let niceNorm = 1;
  if (normalized <= 1) niceNorm = 1;
  else if (normalized <= 2) niceNorm = 2;
  else if (normalized <= 5) niceNorm = 5;
  else niceNorm = 10;
  return Math.max(niceNorm * magnitude, minStep);
}

function RevenueAreaChart({ data }: { data: MonthlyRevenuePoint[] }) {
  const width = 560;
  const height = 220;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = Math.max(...data.map((d) => d.revenue), 0);
  const maxVal = getNiceMax(rawMax, 100);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const points = data.map((d, idx) => {
    const x =
      data.length > 1
        ? padLeft + (idx / (data.length - 1)) * plotW
        : padLeft + plotW / 2;
    const y = padTop + plotH - (d.revenue / maxVal) * plotH;
    return { x, y, ...d };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
      : "";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-56 w-full overflow-visible"
      role="img"
      aria-label="Monthly revenue area chart"
    >
      <defs>
        <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#059669" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {yTicks.map((ratio) => {
        const val = Math.round(maxVal * ratio);
        const y = padTop + plotH - ratio * plotH;
        return (
          <g key={ratio}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="10"
              fill="#64748b"
            >
              {val}
            </text>
          </g>
        );
      })}

      {areaPath && <path d={areaPath} fill="url(#revenueAreaGrad)" />}
      {linePath && (
        <path
          d={linePath}
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {points.map((pt) => (
        <g key={pt.key}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r="4"
            fill="#ffffff"
            stroke="#059669"
            strokeWidth="2.5"
          >
            <title>{`${pt.label}: $${pt.revenue.toFixed(2)} (${pt.orders} orders)`}</title>
          </circle>
          <text
            x={pt.x}
            y={height - 6}
            textAnchor="middle"
            fontSize="11"
            fill="#64748b"
          >
            {pt.label.split(" ")[0]}
          </text>
        </g>
      ))}
    </svg>
  );
}

function SvgBarChart({
  items,
  color,
  ariaLabel,
  unitLabel,
}: {
  items: Array<{ key: string; label: string; value: number }>;
  color: string;
  ariaLabel: string;
  unitLabel: string;
}) {
  const width = 560;
  const height = 220;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = Math.max(...items.map((i) => i.value), 0);
  // Keep count Y-axis ticks as whole integers by snapping maxVal to a multiple of 4
  const niceMax = getNiceMax(rawMax, 4);
  const maxVal = Math.max(4, Math.ceil(Math.max(rawMax, niceMax) / 4) * 4);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const slotW = plotW / Math.max(items.length, 1);
  const barW = Math.min(48, slotW * 0.62);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-56 w-full overflow-visible"
      role="img"
      aria-label={ariaLabel}
    >
      {yTicks.map((ratio) => {
        const val = Math.round(maxVal * ratio);
        const y = padTop + plotH - ratio * plotH;
        return (
          <g key={ratio}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              fontSize="10"
              fill="#64748b"
            >
              {val}
            </text>
          </g>
        );
      })}

      {items.map((item, idx) => {
        const barH = item.value > 0 ? Math.max((item.value / maxVal) * plotH, 4) : 0;
        const x = padLeft + idx * slotW + (slotW - barW) / 2;
        const y = padTop + plotH - barH;
        return (
          <g key={item.key}>
            {barH > 0 && (
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx="6"
                ry="6"
                fill={color}
                className="transition-opacity hover:opacity-85"
              >
                <title>{`${item.label}: ${item.value} ${unitLabel}`}</title>
              </rect>
            )}
            <text
              x={padLeft + idx * slotW + slotW / 2}
              y={height - 6}
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              {item.label.split(" ")[0]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CategoryDonutChart({ data }: { data: CategoryDistributionItem[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const size = 180;
  const strokeWidth = 32;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  if (total === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-brand-muted">
        No products available yet.
      </div>
    );
  }

  const segments = data.reduce<
    Array<{
      category: string;
      count: number;
      pct: number;
      dash: number;
      offset: number;
      color: string;
    }>
  >((acc, item, idx) => {
    const prevSum = acc.reduce((s, seg) => s + seg.pct, 0);
    const pct = item.count / total;
    acc.push({
      category: item.category,
      count: item.count,
      pct,
      dash: Math.max(pct * circumference - 2, 1),
      offset: -prevSum * circumference,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex h-44 w-44 items-center justify-center">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-full w-full -rotate-90"
          role="img"
          aria-label="Products by category donut chart"
        >
          {segments.map((seg) => (
            <circle
              key={seg.category}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.dash} ${circumference}`}
              strokeDashoffset={seg.offset}
            >
              <title>{`${seg.category}: ${seg.count} (${Math.round(seg.pct * 100)}%)`}</title>
            </circle>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-jakarta text-xl font-extrabold text-brand-ink">
            {total}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
            Products
          </span>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        {data.map((item, idx) => (
          <div key={item.category} className="inline-flex items-center gap-1.5 text-xs">
            <span
              className="h-2.5 w-6 shrink-0 rounded-xs"
              style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
              aria-hidden="true"
            />
            <span className="text-brand-muted">
              {item.category} ({item.count})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminOverviewClient() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOverview = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/admin/overview"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data) {
      throw new Error(json.message || "Failed to load admin overview.");
    }
    return json.data as AdminOverviewData;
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
          setErrorMsg((err as Error).message || "Unable to fetch admin stats.");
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
      setErrorMsg((err as Error).message || "Unable to fetch admin stats.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">
          {errorMsg || "Unable to load admin overview."}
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

  const { stats, monthlyRevenue, monthlyRegistrations, categoryDistribution } = data;
  const platformCommission =
    stats.platformCommission ?? Number((stats.verifiedGrossRevenue * 0.1).toFixed(2));

  const kpiCards = [
    {
      label: "Total users",
      value: String(stats.totalUsers),
      icon: Users,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Sellers",
      value: String(stats.totalSellers),
      icon: Tag,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Buyers",
      value: String(stats.totalBuyers),
      icon: ShoppingCart,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total products",
      value: String(stats.totalProducts),
      icon: Package,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Pending approvals",
      value: String(stats.pendingApprovals),
      icon: Zap,
      iconClass: "bg-orange-50 text-orange-600",
    },
    {
      label: "Total orders",
      value: String(stats.totalOrders),
      icon: FileText,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      label: "Verified gross revenue",
      value: `$${stats.verifiedGrossRevenue.toFixed(2)}`,
      icon: DollarSign,
      iconClass: "bg-brand-primary-soft text-brand-primary",
    },
    {
      label: "Platform commission (10%)",
      value: `$${platformCommission.toFixed(2)}`,
      icon: Wallet,
      iconClass: "bg-teal-50 text-brand-secondary",
    },
  ];

  return (
    <div className="space-y-6">
      {/* 8 Compact KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center gap-4 rounded-2xl border border-brand-border bg-white p-5 shadow-xs"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-brand-muted">
                  {card.label}
                </p>
                <p className="mt-0.5 font-jakarta text-xl font-extrabold text-brand-ink">
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2x2 Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          <h2 className="font-jakarta text-base font-bold text-brand-ink">
            Monthly revenue ($)
          </h2>
          <div className="mt-4">
            <RevenueAreaChart data={monthlyRevenue} />
          </div>
        </section>

        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          <h2 className="font-jakarta text-base font-bold text-brand-ink">
            Monthly orders
          </h2>
          <div className="mt-4">
            <SvgBarChart
              items={monthlyRevenue.map((m) => ({
                key: m.key,
                label: m.label,
                value: m.orders,
              }))}
              color="#059669"
              ariaLabel="Monthly orders bar chart"
              unitLabel="orders"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          <h2 className="font-jakarta text-base font-bold text-brand-ink">
            User registrations
          </h2>
          <div className="mt-4">
            <SvgBarChart
              items={monthlyRegistrations.map((m) => ({
                key: m.key,
                label: m.label,
                value: m.users,
              }))}
              color="#0d9488"
              ariaLabel="User registrations bar chart"
              unitLabel="users"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          <h2 className="font-jakarta text-base font-bold text-brand-ink">
            Products by category
          </h2>
          <div className="mt-4">
            <CategoryDonutChart data={categoryDistribution} />
          </div>
        </section>
      </div>
    </div>
  );
}
