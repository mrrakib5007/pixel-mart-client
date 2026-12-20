"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard, {
  type ProductCardItem,
} from "@/components/Cards/ProductCard";

const DEMO_FEATURED_PRODUCTS: ProductCardItem[] = [
  {
    id: "saas-nextjs-starter-kit",
    name: "SaaSify Next.js 16 & Tailwind Starter Template",
    category: "Website Templates",
    thumbnail: "/images/products/saas-template.svg",
    price: 49,
    discountPrice: 35,
    sellerName: "Studio Emerald",
    rating: 4.9,
  },
  {
    id: "fintech-design-system-ui-kit",
    name: "FinFlow Complete Fintech Figma UI Kit",
    category: "UI Kits",
    thumbnail: "/images/products/fintech-ui-kit.svg",
    price: 39,
    discountPrice: 29,
    sellerName: "CraftedUI",
    rating: 4.8,
  },
  {
    id: "multi-vendor-express-api-kit",
    name: "Multi-Vendor Express & MongoDB REST API Boilerplate",
    category: "Source Code",
    thumbnail: "/images/products/ecommerce-api.svg",
    price: 59,
    discountPrice: null,
    sellerName: "DevForge Labs",
    rating: 5.0,
  },
  {
    id: "minimal-3d-marketplace-icons",
    name: "PixelPack 180+ Vector & 3D E-Commerce Icons",
    category: "Graphics",
    thumbnail: "/images/products/3d-icon-pack.svg",
    price: 24,
    discountPrice: 18,
    sellerName: "VisualMint",
    rating: 4.9,
  },
  {
    id: "developer-agency-portfolio-theme",
    name: "Crestfolio Modern Agency & Portfolio Template",
    category: "Website Templates",
    thumbnail: "/images/products/portfolio-theme.svg",
    price: 32,
    discountPrice: null,
    sellerName: "Northline Studio",
    rating: 4.7,
  },
  {
    id: "fullstack-nextjs-architecture-ebook",
    name: "Production Full-Stack Architecture & UI Guide (PDF)",
    category: "E-Books",
    thumbnail: "/images/products/nextjs-ebook.svg",
    price: 25,
    discountPrice: 19,
    sellerName: "CodeCraft Press",
    rating: 4.9,
  },
];

export default function FeaturedProducts() {
  return (
    <section
      aria-labelledby="featured-products-heading"
      className="border-b border-brand-border bg-brand-surface py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2
              id="featured-products-heading"
              className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
            >
              Featured Digital Products
            </h2>
            <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
              Handpicked templates, UI kits, source code, graphics, and e-books
              ready for instant download.
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-brand-border bg-brand-bg px-5 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:self-auto"
          >
            <span>Explore All</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 6 Featured Products Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {DEMO_FEATURED_PRODUCTS.slice(0, 6).map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
