"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Layers,
  Palette,
  Star,
} from "lucide-react";
import ProductSearch from "@/components/Shared/ProductSearch";

const ASSET_PREVIEWS = [
  {
    title: "Website Templates",
    sample: "SaaS Next.js Starter",
    fileBadge: ".ZIP",
    price: "$39",
    rating: "4.9",
    icon: Layers,
    accentBg: "bg-brand-primary-soft text-brand-primary",
    previewType: "template",
    href: "/products?search=Templates",
  },
  {
    title: "UI Kits & Systems",
    sample: "Fintech Design System",
    fileBadge: ".FIG",
    price: "$29",
    rating: "4.8",
    icon: Palette,
    accentBg: "bg-teal-50 text-brand-secondary",
    previewType: "uikit",
    href: "/products?search=UI%20Kits",
  },
  {
    title: "Source Code",
    sample: "Multi-Vendor API Kit",
    fileBadge: ".TSX",
    price: "$49",
    rating: "5.0",
    icon: Code2,
    accentBg: "bg-emerald-50 text-brand-primary-hover",
    previewType: "code",
    href: "/products?search=Source%20Code",
  },
  {
    title: "Graphics & E-Books",
    sample: "Icon Pack & UI Guide",
    fileBadge: ".SVG",
    price: "$19",
    rating: "4.9",
    icon: BookOpen,
    accentBg: "bg-amber-50 text-brand-accent",
    previewType: "graphics",
    href: "/products?search=Illustrations",
  },
] as const;

function AssetMiniPreview({
  type,
}: {
  type: (typeof ASSET_PREVIEWS)[number]["previewType"];
}) {
  if (type === "template") {
    return (
      <div
        aria-hidden="true"
        className="mt-3 space-y-1.5 rounded-xl border border-brand-border/80 bg-brand-bg p-2.5"
      >
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-primary/60" />
          <span className="h-1.5 w-10 rounded-full bg-brand-primary/25" />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <div className="col-span-2 h-7 rounded-md bg-brand-primary/15" />
          <div className="h-7 rounded-md bg-brand-secondary/20" />
        </div>
      </div>
    );
  }

  if (type === "uikit") {
    return (
      <div
        aria-hidden="true"
        className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-brand-border/80 bg-brand-bg p-2.5"
      >
        <div className="flex -space-x-1.5">
          <span className="h-5 w-5 rounded-full border border-white bg-brand-primary" />
          <span className="h-5 w-5 rounded-full border border-white bg-brand-secondary" />
          <span className="h-5 w-5 rounded-full border border-white bg-brand-accent" />
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 w-full rounded-full bg-brand-secondary/25" />
          <span className="h-2 w-2/3 rounded-full bg-brand-border" />
        </div>
      </div>
    );
  }

  if (type === "code") {
    return (
      <div
        aria-hidden="true"
        className="mt-3 space-y-2 rounded-xl border border-brand-border/80 bg-brand-bg p-3"
      >
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-7 rounded-full bg-brand-primary/80" />
          <span className="h-2 w-14 rounded-full bg-brand-primary/25" />
        </div>
        <div className="flex items-center gap-1.5 pl-3">
          <span className="h-2 w-9 rounded-full bg-brand-secondary/70" />
          <span className="h-2 w-10 rounded-full bg-brand-accent/70" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-3 grid grid-cols-4 gap-1.5 rounded-xl border border-brand-border/80 bg-brand-bg p-2.5"
    >
      <span className="h-6 rounded-md bg-amber-200/80" />
      <span className="h-6 rounded-md bg-emerald-200/80" />
      <span className="h-6 rounded-md bg-teal-200/80" />
      <span className="h-6 rounded-md bg-brand-primary/25" />
    </div>
  );
}

export default function Banner() {
  const prefersReducedMotion = useReducedMotion();

  const fadeUpInitial = prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 };
  const fadeUpAnimate = { opacity: 1, y: 0 };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-brand-border bg-brand-bg"
    >
      {/* Subtle Decorative Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-brand-primary/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-brand-secondary/8 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Headline, Search, CTAs */}
          <motion.div
            initial={fadeUpInitial}
            animate={fadeUpAnimate}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            <h1
              id="hero-heading"
              className="font-jakarta text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl lg:text-5xl lg:leading-[1.15]"
            >
              Buy &amp; Sell Premium{" "}
              <span className="text-brand-primary">Digital Products</span>,
              Templates &amp; UI Kits
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-brand-muted sm:text-lg">
              Explore curated website templates, Figma UI kits, production
              source code, vector illustrations, and e-books. Purchase once and
              download securely in seconds.
            </p>

            {/* Reusable Search Component */}
            <ProductSearch className="max-w-2xl pt-1" />

            {/* Primary & Secondary CTAs */}
            <div className="grid grid-cols-1 gap-3 pt-1 sm:inline-grid sm:grid-cols-2">
              <Link
                href="/products"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-6 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <span>Start Selling</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Visual Preview of Digital Asset Types */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ASSET_PREVIEWS.map((asset, index) => {
                const Icon = asset.icon;
                const staggeredClass = index % 2 === 1 ? "sm:translate-y-4" : "";
                return (
                  <motion.div
                    key={asset.title}
                    whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                    transition={{ duration: 0.18 }}
                    className={staggeredClass}
                  >
                    <Link
                      href={asset.href}
                      className="group flex h-full flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-xs transition-all duration-150 hover:border-brand-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                    >
                      <div>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${asset.accentBg}`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="rounded-md border border-brand-border bg-brand-bg px-2 py-0.5 text-[11px] font-semibold text-brand-muted">
                            {asset.fileBadge}
                          </span>
                        </div>

                        <h2 className="font-jakarta text-sm font-bold text-brand-ink transition-colors group-hover:text-brand-primary">
                          {asset.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-brand-muted">
                          {asset.sample}
                        </p>

                        <AssetMiniPreview type={asset.previewType} />
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-brand-border/70 pt-2.5">
                        <span className="font-jakarta text-sm font-bold text-brand-ink">
                          {asset.price}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
                          <Star
                            className="h-3.5 w-3.5 fill-brand-accent text-brand-accent"
                            aria-hidden="true"
                          />
                          {asset.rating}
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
