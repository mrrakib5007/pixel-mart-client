"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Star, User } from "lucide-react";
import WishlistButton from "@/components/Shared/WishlistButton";

export interface ProductCardItem {
  id?: string;
  _id?: string;
  slug?: string;
  name: string;
  category: string;
  thumbnail: string;
  price: number;
  discountPrice?: number | null;
  sellerName: string;
  rating: number;
}

interface ProductCardProps {
  product: ProductCardItem;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const productHref = `/products/${product.slug || product.id || product._id}`;

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.price - (product.discountPrice as number)) / product.price) *
          100
      )
    : 0;

  return (
    <motion.article
      initial={
        prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.35,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.05, 0.25),
        ease: "easeOut",
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-xs transition-shadow duration-200 hover:border-brand-primary/40 hover:shadow-md"
    >
      {/* Thumbnail */}
      <Link
        href={productHref}
        className="relative block aspect-16/10 w-full overflow-hidden bg-brand-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      >
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {hasDiscount && (
          <span className="absolute top-3 right-3 rounded-full bg-brand-accent px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
            -{discountPercent}%
          </span>
        )}

        {(product._id || product.id) && (
          <div className="absolute top-3 left-3 z-10">
            <WishlistButton
              productId={String(product._id || product.id)}
              variant="icon"
            />
          </div>
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Category & Rating */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
            {product.category}
          </span>

          <span
            aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink"
          >
            <Star
              className="h-3.5 w-3.5 fill-brand-accent text-brand-accent"
              aria-hidden="true"
            />
            <span>{product.rating.toFixed(1)}</span>
          </span>
        </div>

        {/* Product Name */}
        <h3 className="font-jakarta line-clamp-2 min-h-12 text-base font-bold leading-snug text-brand-ink transition-colors group-hover:text-brand-primary">
          <Link
            href={productHref}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            {product.name}
          </Link>
        </h3>

        {/* Seller Name */}
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs">
          <User className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span className="truncate">
            <span className="text-slate-400">by </span>
            <span className="font-medium text-slate-700">
              {product.sellerName}
            </span>
          </span>
        </p>

        {/* Price & View Details CTA */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2">
            {hasDiscount ? (
              <>
                <span className="font-jakarta text-lg font-extrabold text-brand-ink">
                  ${product.discountPrice}
                </span>
                <span className="text-xs font-medium text-brand-muted line-through">
                  ${product.price}
                </span>
              </>
            ) : (
              <span className="font-jakarta text-lg font-extrabold text-brand-ink">
                ${product.price}
              </span>
            )}
          </div>

          <Link
            href={productHref}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary px-4 text-xs font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:text-sm"
          >
            <span>View Details</span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
