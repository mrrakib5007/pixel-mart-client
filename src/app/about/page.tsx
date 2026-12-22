import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Download,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | PixelMart",
  description:
    "A home for independent creators and the people who build with their work on PixelMart.",
};

const HIGHLIGHTS = [
  {
    title: "Verified Digital Creators",
    description:
      "Every seller application and product listing is reviewed by our Admin team before going live on the marketplace.",
    icon: BadgeCheck,
  },
  {
    title: "Instant & Reliable Downloads",
    description:
      "Once your Stripe payment is verified on the server, your digital files and license keys unlock immediately.",
    icon: Download,
  },
  {
    title: "90% Creator Revenue Share",
    description:
      "Independent developers, designers, and educators keep 90% of every sale with transparent earnings reporting.",
    icon: Store,
  },
  {
    title: "AI-Powered Discovery",
    description:
      "Describe what you are building and let PixelMart AI recommend the best matching assets from our live catalog.",
    icon: Sparkles,
  },
];

// Public About page with story and beliefs on the left and feature cards on the right
export default function AboutPage() {
  return (
    <div className="bg-brand-bg py-12 sm:py-16">
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
        {/* Split About Section: Text Left, Feature Cards Right */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="rounded-3xl border border-brand-border bg-brand-surface p-7 shadow-xs sm:p-9 lg:col-span-6">
            <h1 className="font-jakarta text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
              About PixelMart
            </h1>
            <p className="mt-2.5 text-base font-medium text-brand-primary">
              A home for independent creators and the people who build with
              their work.
            </p>

            <div className="mt-7 space-y-6">
              <div>
                <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                  Our story
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                  PixelMart started with a simple idea: great digital assets
                  shouldn&apos;t be buried inside giant marketplaces where
                  independent creators struggle to be seen. We built a focused,
                  multi-vendor marketplace where designers and developers publish
                  website templates, UI kits, source code, illustrations,
                  presentation decks and e-books - and customers discover,
                  purchase and download them instantly.
                </p>
              </div>

              <div>
                <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                  What we believe
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                  Creators deserve fair earnings (they keep 90% of every sale)
                  and buyers deserve transparency: clear previews, honest file
                  details and reviews from verified purchasers only.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/products"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
              >
                Explore Products
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border bg-white px-6 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-brand-bg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
              >
                Become a Seller
              </Link>
            </div>
          </div>

          <div
            aria-label="Marketplace highlights"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6"
          >
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Security & Support Banner */}
        <section className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs sm:flex-row sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                Have questions or partnership inquiries?
              </h2>
              <p className="mt-1 text-sm text-brand-muted">
                Reach out to our support team anytime for help with orders,
                licensing, or seller onboarding.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            Contact Us
          </Link>
        </section>
      </div>
    </div>
  );
}
