"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import ReviewCard, {
  type ReviewCardItem,
} from "@/components/Cards/ReviewCard";

const DEMO_REVIEWS: ReviewCardItem[] = [
  {
    id: "rev-1",
    reviewerName: "Tanvir Ahmed",
    rating: 5,
    comment:
      "Smooth activation and instant access right after checkout. Saved me hours of manual marketing work.",
    productName: "WA Sender Pro Marketing Automation Tool",
    productSlug: "wa-sender-pro-marketing-tool",
  },
  {
    id: "rev-2",
    reviewerName: "Nusrat Jahan",
    rating: 5,
    comment:
      "Clean TypeScript code and well-structured Tailwind components. Launched our SaaS MVP over one weekend.",
    productName: "SaaSify Next.js 16 & Tailwind Starter Template",
    productSlug: "saasify-nextjs-starter-template",
  },
  {
    id: "rev-3",
    reviewerName: "Rafiqul Islam",
    rating: 5,
    comment:
      "Verified license worked on the first try and dashboard download history is super convenient.",
    productName: "Adobe Creative Cloud All Apps License (1 Year)",
    productSlug: "adobe-creative-cloud-all-apps",
  },
  {
    id: "rev-4",
    reviewerName: "Farhana Rahman",
    rating: 4,
    comment:
      "Great value for money and fast delivery. Clear instructions made setup effortless for our team.",
    productName: "ChatGPT Plus & GPT-4o Pro Subscription (1 Year)",
    productSlug: "ai-chatgpt-pro-subscription",
  },
];

export default function CustomerReviews() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="customer-reviews-heading"
      className="border-b border-brand-border bg-brand-bg py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl space-y-2">
          <h2
            id="customer-reviews-heading"
            className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
          >
            Customer Reviews
          </h2>
          <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
            Verified buyer feedback from PixelMart customers.
          </p>
        </div>

        {/* Reduced-motion fallback: static 4-column grid */}
        {prefersReducedMotion ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_REVIEWS.map((review, index) => (
              <ReviewCard key={review.id} review={review} index={index} />
            ))}
          </div>
        ) : (
          /* Infinite left-sliding review marquee */
          <div className="relative overflow-hidden">
            {/* Soft left & right edge fades */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-linear-to-r from-brand-bg to-transparent sm:w-16"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-linear-to-l from-brand-bg to-transparent sm:w-16"
            />

            <motion.div
              className="flex w-max gap-5 py-1"
              animate={{ x: ["0%", "-50%"] }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 28,
                  ease: "linear",
                },
              }}
            >
              {/* Primary set */}
              {DEMO_REVIEWS.map((review, index) => (
                <div
                  key={`primary-${review.id}`}
                  className="w-72 shrink-0 sm:w-80"
                >
                  <ReviewCard review={review} index={index} />
                </div>
              ))}

              {/* Duplicate set for seamless infinite loop */}
              {DEMO_REVIEWS.map((review, index) => (
                <div
                  key={`dup-${review.id}`}
                  aria-hidden="true"
                  className="w-72 shrink-0 sm:w-80"
                >
                  <ReviewCard review={review} index={index} />
                </div>
              ))}
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
