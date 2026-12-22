"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import ReviewCard, {
  type ReviewCardItem,
} from "@/components/Cards/ReviewCard";
import { apiUrl } from "@/lib/api";

export default function CustomerReviews() {
  const prefersReducedMotion = useReducedMotion();
  const [reviews, setReviews] = useState<ReviewCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl("/api/products/reviews?limit=8"), {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json?.data)) {
          setReviews(json.data);
        }
      })
      .catch(() => {
        // Leave empty on network abort/error
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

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

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-2xl border border-brand-border bg-brand-surface"
              />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-brand-surface p-8 text-center text-sm text-brand-muted">
            No customer reviews available yet.
          </div>
        ) : prefersReducedMotion ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.map((review, index) => (
              <ReviewCard key={review.id} review={review} index={index} />
            ))}
          </div>
        ) : (
          /* Infinite left-sliding review marquee (pauses on hover) */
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

            <div className="animate-review-marquee flex w-max gap-5 py-1">
              {/* Primary set */}
              {reviews.map((review, index) => (
                <div
                  key={`primary-${review.id}`}
                  className="w-72 shrink-0 sm:w-80"
                >
                  <ReviewCard review={review} index={index} />
                </div>
              ))}

              {/* Duplicate set for seamless infinite loop */}
              {reviews.map((review, index) => (
                <div
                  key={`dup-${review.id}`}
                  aria-hidden="true"
                  className="w-72 shrink-0 sm:w-80"
                >
                  <ReviewCard review={review} index={index} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
