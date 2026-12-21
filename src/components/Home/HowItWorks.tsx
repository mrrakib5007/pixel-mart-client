"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { CreditCard, Download, Search } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Discover",
    description:
      "Search or filter thousands of assets by category, price, rating and file type.",
    icon: Search,
  },
  {
    step: "02",
    title: "Purchase",
    description:
      "Add to cart, apply a coupon and pay securely with SSLCommerz or Stripe.",
    icon: CreditCard,
  },
  {
    step: "03",
    title: "Download & create",
    description:
      "Download instantly, leave a review - or open your own store and start selling.",
    icon: Download,
  },
] as const;

export default function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-b border-brand-border bg-brand-surface py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl space-y-2">
          <p className="font-jakarta text-xs font-bold uppercase tracking-wider text-brand-primary">
            How It Works
          </p>
          <h2
            id="how-it-works-heading"
            className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
          >
            Three steps to your next asset
          </h2>
          <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
            Buying and selling on PixelMart is simple and secure.
          </p>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.step}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 16 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReducedMotion ? 0 : index * 0.06,
                  ease: "easeOut",
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="flex h-full flex-col rounded-2xl border border-brand-primary/40 bg-brand-surface p-6 shadow-md"
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-jakarta text-5xl font-extrabold leading-none tracking-tight text-brand-primary/60">
                    {item.step}
                  </span>
                </div>

                <h3 className="font-jakarta text-lg font-bold text-brand-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
