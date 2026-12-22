"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Package } from "lucide-react";

export interface CreatorCardItem {
  sellerId: string;
  sellerName: string;
  productCount: number;
  totalSales?: number;
  primaryCategory?: string;
  avatar: string | null;
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "PM"
  );
}

interface CreatorCardProps {
  creator: CreatorCardItem;
  index?: number;
}

export default function CreatorCard({ creator, index = 0 }: CreatorCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const showAvatar = Boolean(creator.avatar && !imgFailed);
  const productCountLabel =
    creator.productCount === 1
      ? "1 Published Product"
      : `${creator.productCount} Published Products`;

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
      className="h-full"
    >
      <Link
        href={`/creators/${encodeURIComponent(creator.sellerId)}`}
        className="group flex h-full flex-col items-center rounded-2xl border border-brand-border bg-brand-surface p-6 text-center shadow-xs transition-all duration-200 hover:border-brand-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      >
        {/* Profile Image */}
        <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-brand-primary/20 bg-linear-to-br from-brand-primary to-brand-secondary text-xl font-bold text-white shadow-xs">
          {showAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={creator.avatar as string}
              alt={creator.sellerName}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span>{getInitials(creator.sellerName)}</span>
          )}
        </div>

        {/* Display Name */}
        <div className="flex items-center justify-center gap-1.5">
          <h3 className="font-jakarta text-base font-bold text-brand-ink transition-colors group-hover:text-brand-primary">
            {creator.sellerName}
          </h3>
          <BadgeCheck
            className="h-4 w-4 shrink-0 text-brand-primary"
            aria-label="Verified Seller"
          />
        </div>

        {/* Primary Specialty */}
        {creator.primaryCategory && (
          <p className="mt-1 text-xs font-medium text-brand-muted">
            {creator.primaryCategory}
          </p>
        )}

        {/* Published Product Count */}
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">
          <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{productCountLabel}</span>
        </div>
      </Link>
    </motion.article>
  );
}
