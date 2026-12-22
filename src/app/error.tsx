"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

// Global client error boundary for unexpected runtime failures
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PixelMart route error:", error);
  }, [error]);

  return (
    <section
      className="min-h-[70vh] flex items-center justify-center bg-brand-bg px-4 py-16"
      role="alert"
    >
      <div className="max-w-lg w-full bg-brand-surface border border-brand-border rounded-3xl p-8 sm:p-10 text-center shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-red-50 text-brand-error flex items-center justify-center mx-auto mb-5">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-error mb-2">
          Unexpected Error
        </p>
        <h1 className="font-jakarta text-2xl sm:text-3xl font-bold text-brand-ink">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm sm:text-base text-brand-muted leading-relaxed">
          We hit an unexpected issue while loading this page. You can try
          reloading the view or return to the homepage.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-primary text-white text-sm font-semibold hover:bg-brand-primary-hover transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-brand-border bg-brand-surface text-brand-ink text-sm font-semibold hover:border-brand-primary/40 hover:text-brand-primary transition-colors"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
