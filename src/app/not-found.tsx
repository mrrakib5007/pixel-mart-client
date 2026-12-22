import Link from "next/link";
import { ArrowLeft, Compass, SearchX } from "lucide-react";

// Custom 404 Not Found page for unmatched routes
export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-brand-bg px-4 py-16">
      <div className="max-w-lg w-full bg-brand-surface border border-brand-border rounded-3xl p-8 sm:p-10 text-center shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-brand-primary-soft text-brand-primary flex items-center justify-center mx-auto mb-5">
          <SearchX className="w-8 h-8" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-primary mb-2">
          404 - Page Not Found
        </p>
        <h1 className="font-jakarta text-2xl sm:text-3xl font-bold text-brand-ink">
          We could not find that page
        </h1>
        <p className="mt-3 text-sm sm:text-base text-brand-muted leading-relaxed">
          The page or digital product you are looking for may have been moved,
          removed, or the link might be incorrect.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-primary text-white text-sm font-semibold hover:bg-brand-primary-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-brand-border bg-brand-surface text-brand-ink text-sm font-semibold hover:border-brand-primary/40 hover:text-brand-primary transition-colors"
          >
            <Compass className="w-4 h-4" />
            Explore Products
          </Link>
        </div>
      </div>
    </section>
  );
}
