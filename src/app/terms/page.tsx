import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions | PixelMart",
  description:
    "Review the PixelMart Terms & Conditions for buyers, sellers, digital product licensing, and platform usage.",
};

export default function TermsPage() {
  return (
    <div className="bg-brand-bg py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-3xl border border-brand-border bg-brand-surface p-6 shadow-xs sm:p-10">
          <header className="border-b border-brand-border pb-6">
            <h1 className="font-jakarta text-3xl font-extrabold text-brand-ink">
              Terms &amp; Conditions
            </h1>
            <p className="mt-2 text-xs font-medium text-brand-muted">
              Last updated: December 2026
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              1. Marketplace Accounts
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              All new accounts start with the Buyer role. Buyers may apply to
              become a Seller through the Become a Seller page, subject to
              Admin review. Accounts that violate platform rules may be blocked
              by an Administrator.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              2. Digital Product Purchases &amp; Downloads
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              Purchases are final once verified by the payment gateway and
              downloads are unlocked. Buyers receive a license to use the
              purchased digital asset according to the product description and
              may re-download items anytime from their Buyer Dashboard.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              3. Seller Responsibilities &amp; Commission
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              Sellers must only upload original or properly licensed digital
              products. All new product submissions start in Pending status for
              Admin approval. PixelMart charges a 10% platform commission per
              verified sale, and Sellers retain 90% net earnings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              4. Reviews &amp; Moderation
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted">
              Only verified purchasers may leave a product review. Sellers may
              not edit or delete customer reviews. Administrators may remove
              reviews that contain spam, abuse, or policy violations.
            </p>
          </section>

          <footer className="border-t border-brand-border pt-6 text-sm text-brand-muted">
            Need clarification?{" "}
            <Link
              href="/contact"
              className="font-semibold text-brand-primary hover:underline"
            >
              Reach out to PixelMart Support
            </Link>
            .
          </footer>
        </article>
      </div>
    </div>
  );
}
