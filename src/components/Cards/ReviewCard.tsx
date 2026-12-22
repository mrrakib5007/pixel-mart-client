"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Quote, Star } from "lucide-react";

export interface ReviewCardItem {
  id: string;
  reviewerName: string;
  reviewerImage?: string | null;
  rating: number;
  comment: string;
  productName: string;
  productSlug: string;
}

interface ReviewCardProps {
  review: ReviewCardItem;
  index?: number;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function ReviewCard({ review, index = 0 }: ReviewCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const initials = getInitials(review.reviewerName);
  const [imgFailed, setImgFailed] = useState(false);
  const showAvatar = Boolean(review.reviewerImage && !imgFailed);

  return (
    <motion.article
      initial={
        prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.35,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.05, 0.25),
        ease: "easeOut",
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      className="relative flex h-full flex-col rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs transition-shadow duration-200 hover:border-brand-primary/40 hover:shadow-md"
    >
      {/* Top-right Quote Icon */}
      <Quote
        className="pointer-events-none absolute top-4 right-5 h-9 w-9 text-brand-primary/25"
        aria-hidden="true"
      />

      {/* Rating Stars */}
      <div className="mb-4 flex items-center gap-2 pr-10">
        <div
          aria-label={`Rated ${review.rating} out of 5 stars`}
          className="flex items-center gap-0.5"
        >
          {Array.from({ length: 5 }).map((_, starIdx) => {
            const filled = starIdx < Math.round(review.rating);
            return (
              <Star
                key={starIdx}
                className={`h-4 w-4 ${
                  filled
                    ? "fill-brand-accent text-brand-accent"
                    : "fill-brand-border text-brand-border"
                }`}
                aria-hidden="true"
              />
            );
          })}
          <span className="ml-1.5 text-xs font-bold text-brand-ink">
            {review.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Review Comment */}
      <p className="text-sm leading-relaxed text-brand-muted">
        &ldquo;{review.comment}&rdquo;
      </p>

      {/* Reviewer */}
      <div className="mt-auto pt-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary-soft text-xs font-bold text-brand-primary">
            {showAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={review.reviewerImage as string}
                alt={review.reviewerName}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <p className="truncate font-jakarta text-sm font-bold text-brand-ink">
                {review.reviewerName}
              </p>
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                aria-label="Verified Purchaser"
              />
            </div>
            <Link
              href={`/products/${review.productSlug}`}
              className="mt-0.5 block truncate text-[11px] font-medium text-brand-primary hover:underline"
            >
              {review.productName}
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
