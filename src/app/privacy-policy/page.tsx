import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | PixelMart",
  description:
    "Read PixelMart's Privacy Policy regarding account data, authentication sessions, and payment security.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-brand-bg py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-3xl border border-brand-border bg-brand-surface p-6 shadow-xs sm:p-10">
          <header className="border-b border-brand-border pb-6">
            <h1 className="font-jakarta text-3xl font-extrabold text-brand-ink">
              Privacy Policy
            </h1>
            <p className="mt-2 text-xs font-medium text-brand-muted">
              Last updated: December 2026
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              1. Information We Collect
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              When you register on PixelMart, we collect your name, email
              address, optional profile photo, and role information. If you
              apply to become a Seller, we also store your storefront name,
              category, description, and optional portfolio link.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              2. Authentication &amp; Session Security
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              We use Better Auth with HTTP-only session cookies to keep your
              account secure. Passwords are always hashed before storage and are
              never stored or logged in plain text.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              3. Payment Processing
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              All checkout payments are processed securely through Stripe.
              PixelMart never stores raw credit card numbers or sensitive
              payment credentials on our servers. We only retain verified
              transaction IDs and order statuses for download access and
              auditing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              4. Digital Product Files
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              Deliverable digital product files uploaded by Sellers are stored
              privately on the server and are only unlocked for Buyers who have
              a verified paid order.
            </p>
          </section>

          <footer className="border-t border-brand-border pt-6 text-sm text-brand-muted">
            Questions about your data?{" "}
            <Link
              href="/contact"
              className="font-semibold text-brand-primary hover:underline"
            >
              Contact our support team
            </Link>
            .
          </footer>
        </article>
      </div>
    </div>
  );
}
