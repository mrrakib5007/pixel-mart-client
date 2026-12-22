import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ShieldX } from "lucide-react";

export const metadata: Metadata = {
  title: "Unauthorized",
  description: "You do not have permission to access this page on PixelMart.",
};

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-brand-bg px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-brand-border bg-brand-surface p-8 text-center shadow-sm">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-brand-error">
          <ShieldX className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink">
          Access Denied
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-brand-muted">
          You do not have permission to view this page. Please sign in with an
          authorized account or return to the marketplace.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-brand-border bg-brand-surface px-5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-bg"
          >
            Explore Products
          </Link>
        </div>
      </div>
    </div>
  );
}
