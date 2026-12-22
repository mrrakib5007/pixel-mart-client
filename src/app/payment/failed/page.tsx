"use client";

import React from "react";
import Link from "next/link";
import { XCircle } from "lucide-react";
import ProtectedRoute from "@/components/Auth/ProtectedRoute";

export default function PaymentFailedPage() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-[70vh] items-center justify-center bg-brand-bg px-4 py-14">
        <div className="w-full max-w-md rounded-3xl border border-brand-border bg-brand-surface p-8 text-center shadow-sm">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-brand-error">
            <XCircle className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="font-jakarta text-2xl font-extrabold text-brand-ink">
            Payment Failed
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            Your payment could not be processed. No charges were finalized.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/checkout"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
            >
              Try Again
            </Link>
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-brand-border bg-brand-surface px-6 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-bg"
            >
              Explore Products
            </Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
