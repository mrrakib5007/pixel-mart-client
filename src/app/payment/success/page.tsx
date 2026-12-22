"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import ProtectedRoute from "@/components/Auth/ProtectedRoute";
import { useCart } from "@/context/CartContext";
import { apiUrl } from "@/lib/api";

interface VerifiedOrder {
  _id: string;
  orderCode: string;
  transactionId?: string;
  finalAmount: number;
  items: { productId: string; name: string; paidPrice: number }[];
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const { clearCart } = useCart();

  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    sessionId ? "verifying" : "error"
  );
  const [order, setOrder] = useState<VerifiedOrder | null>(null);
  const [errorMsg, setErrorMsg] = useState(
    sessionId ? "" : "Missing Stripe session ID."
  );

  useEffect(() => {
    if (!sessionId) return;
    let ignore = false;

    async function verifyPayment() {
      try {
        const res = await fetch(apiUrl("/api/payments/verify"), {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId }),
        });

        const json = await res.json();
        if (!res.ok || !json.data) {
          if (!ignore) {
            setStatus("error");
            setErrorMsg(json.message || "Payment verification failed.");
          }
          return;
        }

        if (!ignore) {
          setOrder(json.data);
          setStatus("success");
          clearCart();
        }
      } catch {
        if (!ignore) {
          setStatus("error");
          setErrorMsg("Unable to verify payment with the server.");
        }
      }
    }

    verifyPayment();
    return () => {
      ignore = true;
    };
  }, [sessionId, clearCart]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-brand-bg px-4 py-14">
      <div className="w-full max-w-lg rounded-3xl border border-brand-border bg-brand-surface p-8 text-center shadow-sm">
        {status === "verifying" ? (
          <div className="py-6">
            <Loader2
              className="mx-auto h-10 w-10 animate-spin text-brand-primary"
              aria-hidden="true"
            />
            <h1 className="mt-4 font-jakarta text-xl font-extrabold text-brand-ink">
              Verifying Payment...
            </h1>
            <p className="mt-1.5 text-sm text-brand-muted">
              Confirming your Stripe transaction with the server.
            </p>
          </div>
        ) : status === "success" && order ? (
          <div>
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="font-jakarta text-2xl font-extrabold text-brand-ink">
              Payment Successful
            </h1>
            <p className="mt-1.5 text-sm text-brand-muted">
              Thank you for your purchase. Your digital products are ready.
            </p>

            <div className="mt-6 space-y-2 rounded-2xl border border-brand-border bg-brand-bg/70 p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-brand-muted">Order ID</span>
                <span className="font-bold text-brand-ink">
                  {order.orderCode}
                </span>
              </div>
              {order.transactionId && (
                <div className="flex justify-between gap-4">
                  <span className="text-brand-muted">Transaction ID</span>
                  <span className="truncate font-mono text-xs text-brand-ink">
                    {order.transactionId}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-brand-border pt-2 font-bold">
                <span className="text-brand-ink">Amount Paid</span>
                <span className="text-brand-primary">
                  ${order.finalAmount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard/buyer/purchases"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
              >
                View My Purchases
              </Link>
              <Link
                href="/products"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-brand-border bg-brand-surface px-6 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-bg"
              >
                Continue Exploring
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-brand-error">
              <XCircle className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="font-jakarta text-2xl font-extrabold text-brand-ink">
              Verification Issue
            </h1>
            <p className="mt-2 text-sm text-brand-muted">{errorMsg}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/checkout"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
              >
                Back to Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <ProtectedRoute allowedRoles={["Buyer"]}>
      <PaymentSuccessContent />
    </ProtectedRoute>
  );
}
