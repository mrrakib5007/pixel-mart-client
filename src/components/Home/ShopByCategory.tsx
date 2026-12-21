"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  BookOpen,
  Code2,
  Folder,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  Video,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface CategoryItem {
  name: string;
  count: number;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "Marketing & Sales": TrendingUp,
  "Software & Tools": Wrench,
  "AI & Design": Sparkles,
  "VPN & Security": ShieldCheck,
  "UI Kits & Templates": Layers,
  "Developer Tools": Terminal,
  "Video & Media": Video,
  "E-Books & Guides": BookOpen,
  "Graphics & Assets": Palette,
  "Source Code": Code2,
};

export default function ShopByCategory() {
  const prefersReducedMotion = useReducedMotion();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function fetchCategories() {
      try {
        const res = await fetch(apiUrl("/api/products/categories"));
        if (!res.ok) throw new Error("Failed to load categories");
        const json = await res.json();
        if (!ignore && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      } catch {
        if (!ignore) setCategories([]);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    }

    fetchCategories();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section
      aria-labelledby="shop-by-category-heading"
      className="border-b border-brand-border bg-brand-surface py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-10 max-w-2xl space-y-2">
          <h2
            id="shop-by-category-heading"
            className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl"
          >
            Shop by Category
          </h2>
          <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
            Browse digital products, tools, and subscriptions by
            category.
          </p>
        </div>

        {/* Category Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div
                key={idx}
                className="flex h-36 animate-pulse flex-col items-center justify-center gap-3 rounded-2xl border border-brand-border bg-brand-bg p-5"
              >
                <div className="h-11 w-11 rounded-xl bg-brand-border/70" />
                <div className="h-4 w-24 rounded-md bg-brand-border/70" />
                <div className="h-3 w-16 rounded-md bg-brand-border/60" />
              </div>
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category, index) => {
              const Icon = CATEGORY_ICONS[category.name] || Folder;
              const countLabel =
                category.count === 1
                  ? "1 Product"
                  : `${category.count} Products`;

              return (
                <motion.div
                  key={category.name}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 14 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.3,
                    delay: prefersReducedMotion
                      ? 0
                      : Math.min(index * 0.03, 0.25),
                    ease: "easeOut",
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                >
                  <Link
                    href={`/products?category=${encodeURIComponent(category.name)}`}
                    className="group flex h-full flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-bg/60 p-5 text-center transition-all duration-150 hover:border-brand-primary/40 hover:bg-brand-surface hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                  >
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary transition-colors duration-150 group-hover:bg-brand-primary group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-jakarta text-sm font-bold text-brand-ink transition-colors group-hover:text-brand-primary">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-brand-muted">
                      {countLabel}
                    </p>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-brand-border bg-brand-bg p-8 text-center">
            <p className="text-sm text-brand-muted">
              No categories available right now.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
