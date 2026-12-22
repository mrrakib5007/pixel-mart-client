"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Loader2,
  PauseCircle,
  PlayCircle,
  Plus,
  Ticket,
  Trash2,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface CouponItem {
  _id: string;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Admin coupon management page for creating, pausing, and deleting discount codes
export default function AdminCouponsClient() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("50");
  const [expiresAt, setExpiresAt] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadCoupons() {
      try {
        const res = await fetch(apiUrl("/api/admin/coupons"), {
          credentials: "include",
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          toast.error(json.message || "Failed to load coupons.");
          return;
        }
        setCoupons(json.data || []);
      } catch {
        if (!cancelled) toast.error("Unable to load coupons.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCoupons();
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !expiresAt) {
      toast.error("Please enter a coupon code and expiry date.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch(apiUrl("/api/admin/coupons"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount || 0),
          maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
          usageLimit: Number(usageLimit),
          expiresAt,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to create coupon.");
        return;
      }

      toast.success(json.message || "Coupon created!");
      setCode("");
      setMaxDiscountAmount("");
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error("Unable to create coupon.");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (item: CouponItem) => {
    setBusyId(item._id);
    try {
      const res = await fetch(apiUrl(`/api/admin/coupons/${item._id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to update coupon.");
        return;
      }
      toast.success(json.message || "Coupon updated.");
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error("Network error while updating coupon.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(apiUrl(`/api/admin/coupons/${id}`), {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to delete coupon.");
        return;
      }
      toast.success("Coupon deleted.");
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error("Network error while deleting coupon.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
          Coupon &amp; Discount Management
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Create promotional discount codes with expiry dates and usage limits.
        </p>
      </div>

      {/* Create Coupon Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs space-y-4"
      >
        <h2 className="font-jakarta text-base font-bold text-brand-ink">
          Create New Coupon
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-brand-ink">
              Coupon Code *
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="PIXEL20"
              className="mt-1 w-full rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-sm uppercase text-brand-ink focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink">
              Discount Type *
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percent" | "fixed")
              }
              className="mt-1 w-full rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink">
              Discount Value *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink">
              Min Order ($)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              className="mt-1 w-full rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink">
              Usage Limit *
            </label>
            <input
              type="number"
              min="1"
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              className="mt-1 w-full rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-ink">
              Expiry Date *
            </label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-60"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>Create Coupon</span>
          </button>
        </div>
      </form>

      {/* Coupons List */}
      {loading ? (
        <div className="flex min-h-50 items-center justify-center rounded-2xl border border-brand-border bg-brand-surface">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
        </div>
      ) : coupons.length === 0 ? (
        <div className="flex min-h-50 flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-surface p-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <Ticket className="h-6 w-6" />
          </div>
          <p className="font-jakarta text-base font-bold text-brand-ink">
            No coupons created yet
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            Create your first promotional coupon above.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {coupons.map((c) => (
              <div
                key={c._id}
                className="rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-jakarta text-base font-extrabold text-brand-ink">
                    {c.code}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      c.isActive
                        ? "border-brand-primary/25 bg-brand-primary-soft text-brand-primary"
                        : "border-slate-200 bg-slate-100 text-slate-600"
                    }`}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="text-xs text-brand-muted">
                  Discount:{" "}
                  <strong className="text-brand-ink">
                    {c.discountType === "percent"
                      ? `${c.discountValue}%`
                      : `$${c.discountValue.toFixed(2)}`}
                  </strong>{" "}
                  - Used: {c.usedCount}/{c.usageLimit} - Expires:{" "}
                  {formatDate(c.expiresAt)}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === c._id}
                    onClick={() => handleToggle(c)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-brand-border px-2.5 py-1.5 text-xs font-semibold text-brand-ink"
                  >
                    {c.isActive ? "Pause" : "Activate"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c._id}
                    onClick={() => handleDelete(c._id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-brand-error"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-xs md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg text-xs font-semibold uppercase tracking-wide text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Discount</th>
                  <th className="px-5 py-3.5">Min Order</th>
                  <th className="px-5 py-3.5">Usage</th>
                  <th className="px-5 py-3.5">Expires</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {coupons.map((c) => (
                  <tr key={c._id} className="hover:bg-brand-bg/50">
                    <td className="px-5 py-3.5 font-jakarta font-bold text-brand-ink">
                      {c.code}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-brand-primary">
                      {c.discountType === "percent"
                        ? `${c.discountValue}%`
                        : `$${c.discountValue.toFixed(2)}`}
                    </td>
                    <td className="px-5 py-3.5 text-brand-muted">
                      ${Number(c.minOrderAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5 text-brand-ink">
                      {c.usedCount} / {c.usageLimit}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-brand-muted">
                      {formatDate(c.expiresAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          c.isActive
                            ? "border-brand-primary/25 bg-brand-primary-soft text-brand-primary"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === c._id}
                          onClick={() => handleToggle(c)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-brand-border px-2.5 py-1.5 text-xs font-semibold text-brand-ink hover:border-brand-primary/40"
                        >
                          {c.isActive ? (
                            <>
                              <PauseCircle className="h-3.5 w-3.5" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="h-3.5 w-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === c._id}
                          onClick={() => handleDelete(c._id)}
                          aria-label={`Delete coupon ${c.code}`}
                          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-brand-error hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
