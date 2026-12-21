"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Download, FileCheck2, ShieldCheck, Store } from "lucide-react";

const BENEFITS = [
  {
    title: "Secure purchases",
    description:
      "Every payment is verified by the payment gateway on the server before a download is unlocked.",
    icon: ShieldCheck,
  },
  {
    title: "Instant downloads",
    description:
      "Access your files once payment is verified and re-download anytime from your dashboard.",
    icon: Download,
  },
  {
    title: "Creator-friendly tools",
    description:
      "Sellers keep 90% of every sale with a simple dashboard for products, sales and earnings.",
    icon: Store,
  },
  {
    title: "Transparent product info",
    description:
      "Clear file types, sizes, previews and verified-buyer reviews so you know exactly what you get.",
    icon: FileCheck2,
  },
] as const;

export default function WhyChoosePixelMart() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="why-choose-heading"
      className="border-b border-brand-border bg-brand-surface py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl space-y-2">
          <h2
            id="why-choose-heading"
            className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
          >
            Why choose PixelMart
          </h2>
          <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
            A marketplace built on trust for both buyers and creators.
          </p>
        </div>

        {/* 4 Equal-Height Feature Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 16 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.35,
                  delay: prefersReducedMotion ? 0 : index * 0.05,
                  ease: "easeOut",
                }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                className="group flex h-full flex-col rounded-2xl border border-brand-border bg-brand-bg/60 p-6 transition-all duration-200 hover:border-brand-primary/40 hover:bg-brand-surface hover:shadow-md"
              >
                <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary transition-colors duration-200 group-hover:bg-brand-primary group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-jakarta text-base font-bold text-brand-ink">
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
