"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Store } from "lucide-react";

export default function BecomeASellerCTA() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="become-seller-cta-heading"
      className="bg-brand-bg py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-primary via-brand-primary to-brand-secondary px-6 py-10 text-white shadow-lg sm:px-12 sm:py-14"
        >
          {/* Decorative soft highlights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-black/10 blur-2xl"
          />

          <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
            <div className="space-y-3">
              <h2
                id="become-seller-cta-heading"
                className="font-jakarta text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl"
              >
                Turn your creativity into income
              </h2>
              <p className="text-sm leading-relaxed text-emerald-50 sm:text-base">
                Open your store, upload your first product and keep 90% of every
                sale. Applications are reviewed within 48 hours.
              </p>
            </div>

            <Link
              href="/become-seller"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2.5 rounded-xl bg-white px-7 text-sm font-bold text-brand-primary shadow-sm transition-all duration-150 hover:bg-brand-primary-soft hover:text-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>Become a Seller</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
