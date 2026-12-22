"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { apiUrl } from "@/lib/api";

interface SuggestedCoupon {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
}

export default function CheckoutClient() {
  const { items, removeFromCart, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    couponDiscount: number;
  } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [suggestedCoupons, setSuggestedCoupons] = useState<SuggestedCoupon[]>(
    []
  );

  useEffect(() => {
    let cancelled = false;
    async function loadAvailableCoupons() {
      try {
        const res = await fetch(apiUrl("/api/orders/available-coupons"), {
          credentials: "include",
        });
        const json = await res.json();
        if (!cancelled && res.ok && json.success && Array.isArray(json.data)) {
          setSuggestedCoupons(json.data);
        }
      } catch {
        // Ignore silent coupon suggestion load failures
      }
    }
    loadAvailableCoupons();
    return () => {
      cancelled = true;
    };
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const productTotal = items.reduce((sum, item) => {
    const hasDiscount =
      typeof item.discountPrice === "number" &&
      item.discountPrice > 0 &&
      item.discountPrice < item.price;
    return sum + (hasDiscount ? (item.discountPrice as number) : item.price);
  }, 0);
  const productDiscount = Math.max(0, subtotal - productTotal);
  const couponDiscount = appliedCoupon ? appliedCoupon.couponDiscount : 0;
  const finalAmount = Math.max(0.5, productTotal - couponDiscount);
  const discountAmount = productDiscount + couponDiscount;

  const handleApplyCoupon = async (overrideCode?: string) => {
    const code = (overrideCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a coupon code.");
      return;
    }

    setApplyingCoupon(true);
    try {
      const res = await fetch(apiUrl("/api/orders/validate-coupon"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          productIds: items.map((item) => item.id),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Invalid coupon code.");
        return;
      }

      setAppliedCoupon({
        code: json.data.code,
        couponDiscount: Number(json.data.couponDiscount || 0),
      });
      setCouponInput(json.data.code);
      toast.success(json.message || "Coupon applied!");
    } catch {
      toast.error("Unable to validate coupon right now.");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleStripeCheckout = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch(apiUrl("/api/orders/checkout"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productIds: items.map((item) => item.id),
          clientOrigin: window.location.origin,
          ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.data?.url) {
        toast.error(json.message || "Unable to initiate Stripe payment.");
        return;
      }

      window.location.href = json.data.url;
    } catch {
      toast.error("Checkout failed. Please ensure the server is running.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] bg-brand-bg px-4 py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-brand-border bg-brand-surface p-8 text-center shadow-xs sm:p-10">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="font-jakarta text-2xl font-extrabold text-brand-ink">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            Add digital templates, UI kits, software tools, or subscriptions to
            your cart before checking out.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
          >
            <span>Explore Products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
              Checkout
            </h1>
            <p className="mt-1 text-sm text-brand-muted">
              Review your selected digital products and complete payment via
              Stripe.
            </p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="cursor-pointer text-xs font-semibold text-brand-muted underline-offset-2 hover:text-brand-error hover:underline"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items List */}
          <div className="space-y-4 lg:col-span-7">
            {items.map((item) => {
              const hasDiscount =
                typeof item.discountPrice === "number" &&
                item.discountPrice > 0 &&
                item.discountPrice < item.price;
              const unitPrice = hasDiscount
                ? (item.discountPrice as number)
                : item.price;

              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/products/${item.slug || item.id}`}
                      className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-brand-border bg-brand-bg"
                    >
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                        {item.category}
                      </span>
                      <Link
                        href={`/products/${item.slug || item.id}`}
                        className="mt-1 block truncate font-jakarta text-sm font-bold text-brand-ink hover:text-brand-primary sm:text-base"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-brand-muted">
                        by {item.sellerName} - {item.fileType}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-brand-border pt-3 sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="font-jakarta text-base font-extrabold text-brand-ink">
                        ${unitPrice.toFixed(2)}
                      </p>
                      {hasDiscount && (
                        <p className="text-xs text-brand-muted line-through">
                          ${item.price.toFixed(2)}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-brand-border bg-brand-bg text-brand-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-brand-error"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Order Summary & Stripe Payment */}
          <div className="lg:col-span-5">
            <div className="sticky top-22 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs">
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                Order Summary
              </h2>

              <div className="mt-4 space-y-3 rounded-xl border border-brand-border bg-brand-bg/70 p-4 text-sm">
                <div className="flex items-center justify-between text-brand-muted">
                  <span>Subtotal ({items.length} items)</span>
                  <span className="font-medium text-brand-ink">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-brand-muted">
                  <span>Applicable Discount</span>
                  <span className="font-medium text-brand-primary">
                    -${discountAmount.toFixed(2)}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-brand-primary">
                    <span>Coupon ({appliedCoupon.code})</span>
                    <span>-${couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-brand-border pt-3 font-jakarta text-base font-extrabold text-brand-ink">
                  <span>Final Amount</span>
                  <span>${finalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Coupon Input */}
              <div className="mt-4">
                <label
                  htmlFor="checkout-coupon"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Have a coupon code?
                </label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
                    <input
                      id="checkout-coupon"
                      type="text"
                      value={couponInput}
                      disabled={Boolean(appliedCoupon)}
                      onChange={(e) =>
                        setCouponInput(e.target.value.toUpperCase())
                      }
                      placeholder="Enter code (e.g. PIXEL20)"
                      className="h-10 w-full rounded-xl border border-brand-border bg-brand-bg pl-9 pr-3 text-xs font-semibold uppercase text-brand-ink focus:border-brand-primary focus:outline-none disabled:opacity-70"
                    />
                  </div>
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setCouponInput("");
                      }}
                      className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-brand-error hover:bg-red-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={applyingCoupon}
                      onClick={() => handleApplyCoupon()}
                      className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-brand-border bg-brand-bg px-4 text-xs font-semibold text-brand-ink hover:border-brand-primary/40 hover:text-brand-primary disabled:opacity-60"
                    >
                      {applyingCoupon ? "Checking..." : "Apply"}
                    </button>
                  )}
                </div>

                {suggestedCoupons.length > 0 && !appliedCoupon && (
                  <div className="mt-2.5">
                    <p className="text-[11px] font-medium text-brand-muted">
                      Available coupons (click to apply):
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {suggestedCoupons.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          disabled={applyingCoupon}
                          onClick={() => {
                            setCouponInput(c.code);
                            handleApplyCoupon(c.code);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-dashed border-brand-primary/40 bg-brand-primary-soft/60 px-2.5 py-1 text-[11px] font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white disabled:opacity-50"
                        >
                          <span>{c.code}</span>
                          <span className="opacity-85">
                            (
                            {c.discountType === "percent"
                              ? `${c.discountValue}% off`
                              : `$${c.discountValue.toFixed(2)} off`}
                            {c.minOrderAmount > 0
                              ? `, min $${c.minOrderAmount}`
                              : ""}
                            )
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleStripeCheckout}
                className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-sm font-bold text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isProcessing ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Redirecting to Stripe...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span>Pay ${finalAmount.toFixed(2)} with Stripe</span>
                  </>
                )}
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-brand-muted">
                <ShieldCheck
                  className="h-4 w-4 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Verified server-side checkout &amp; instant download</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
