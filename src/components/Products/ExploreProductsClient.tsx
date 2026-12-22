"use client";

import React, { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductCard, {
  type ProductCardItem,
} from "@/components/Cards/ProductCard";
import ProductSearch from "@/components/Shared/ProductSearch";
import AiRecommender from "@/components/Products/AiRecommender";
import { apiUrl } from "@/lib/api";

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface FilterOptions {
  categories: string[];
  fileTypes: string[];
}

const SORT_OPTIONS = [
  { value: "newest", label: "Recently Added" },
  { value: "popular", label: "Best Selling / Most Popular" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const;

const RATING_OPTIONS = [
  { value: "", label: "All Ratings" },
  { value: "4", label: "4 Stars & Up" },
  { value: "3", label: "3 Stars & Up" },
  { value: "2", label: "2 Stars & Up" },
  { value: "1", label: "1 Star & Up" },
] as const;

export default function ExploreProductsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const fileType = searchParams.get("fileType") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const rating = searchParams.get("rating") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    categories: [],
    fileTypes: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const updateParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, val]) => {
        if (val === null || val === "") {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      });

      if (resetPage) {
        next.delete("page");
      }

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      setIsLoading(true);
      setErrorMsg(null);

      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (category) params.set("category", category);
        if (fileType) params.set("fileType", fileType);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (rating) params.set("rating", rating);
        if (sort) params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "9");

        const res = await fetch(
          apiUrl(`/api/products?${params.toString()}`),
          { signal: controller.signal }
        );

        if (!res.ok) {
          throw new Error("Unable to load products from the server.");
        }

        const json = await res.json();
        setProducts(Array.isArray(json.data) ? json.data : []);
        if (json.pagination) setPagination(json.pagination);
        if (json.filters) setFilterOptions(json.filters);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg(
            "Could not connect to the product catalog. Please ensure the backend server is running."
          );
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, [search, category, fileType, minPrice, maxPrice, rating, sort, page]);

  const handlePriceApply = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const nextMin = String(formData.get("minPrice") || "").trim();
    const nextMax = String(formData.get("maxPrice") || "").trim();
    updateParams({
      minPrice: nextMin || null,
      maxPrice: nextMax || null,
    });
  };

  const resetAllFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const hasActiveFilters = Boolean(
    search || category || fileType || minPrice || maxPrice || rating
  );

  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.total,
    pagination.page * pagination.limit
  );

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Page Header & Search */}
      <section className="border-b border-brand-border bg-brand-surface py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <h1 className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
                Explore Digital Products
              </h1>
              <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
                Discover digital templates, software tools, AI subscriptions,
                and assets.
              </p>
            </div>

            <ProductSearch
              initialQuery={search}
              onSearch={(q) => updateParams({ search: q || null })}
              showButton={false}
              liveSearch={true}
              compact={true}
              showSuggestions={false}
              className="w-full lg:max-w-md"
            />
          </div>
        </div>
      </section>

      {/* Main Content: AI Assistant + Filters + Product Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-8">
          <AiRecommender />
        </div>
        {/* Mobile Filter Toggle & Sort Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-4 text-sm font-semibold text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-brand-primary" aria-hidden="true" />
              <span>Filters</span>
            </button>

            <p className="text-sm text-brand-muted">
              {isLoading ? (
                "Loading products..."
              ) : (
                <>
                  Showing{" "}
                  <span className="font-semibold text-brand-ink">
                    {startItem}-{endItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-brand-ink">
                    {pagination.total}
                  </span>{" "}
                  products
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="products-sort-select"
              className="text-xs font-semibold uppercase tracking-wide text-brand-muted"
            >
              Sort by
            </label>
            <select
              id="products-sort-select"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="h-10 rounded-xl border border-brand-border bg-brand-surface px-3 text-sm font-medium text-brand-ink focus:border-brand-primary focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-brand-muted">
              Active filters:
            </span>
            {search && (
              <button
                type="button"
                onClick={() => updateParams({ search: null })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary"
              >
                <span>Search: {search}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {category && (
              <button
                type="button"
                onClick={() => updateParams({ category: null })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary"
              >
                <span>Category: {category}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {fileType && (
              <button
                type="button"
                onClick={() => updateParams({ fileType: null })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary"
              >
                <span>File: {fileType}</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {(minPrice || maxPrice) && (
              <button
                type="button"
                onClick={() => updateParams({ minPrice: null, maxPrice: null })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary"
              >
                <span>
                  Price: ${minPrice || "0"} - ${maxPrice || "Any"}
                </span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {rating && (
              <button
                type="button"
                onClick={() => updateParams({ rating: null })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary"
              >
                <span>Rating: {rating}+ Stars</span>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-brand-muted underline-offset-2 hover:text-brand-primary hover:underline"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Clear all</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Filters */}
          <aside
            aria-label="Product filters"
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:col-span-3 lg:block`}
          >
            <div className="sticky top-22 space-y-6 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-brand-border pb-3">
                <h2 className="font-jakarta text-base font-bold text-brand-ink">
                  Filter Products
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="cursor-pointer text-xs font-semibold text-brand-primary hover:text-brand-primary-hover"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Category
                </h3>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => updateParams({ category: null })}
                    className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      !category
                        ? "bg-brand-primary-soft font-semibold text-brand-primary"
                        : "text-brand-ink hover:bg-brand-bg"
                    }`}
                  >
                    All Categories
                  </button>
                  {filterOptions.categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => updateParams({ category: cat })}
                      className={`cursor-pointer rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        category === cat
                          ? "bg-brand-primary-soft font-semibold text-brand-primary"
                          : "text-brand-ink hover:bg-brand-bg"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <form
                key={`${minPrice}-${maxPrice}`}
                onSubmit={handlePriceApply}
                className="space-y-2.5 border-t border-brand-border pt-5"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Price Range (USD)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="filter-min-price" className="sr-only">
                      Minimum price
                    </label>
                    <input
                      id="filter-min-price"
                      name="minPrice"
                      type="number"
                      min="0"
                      inputMode="numeric"
                      placeholder="Min $"
                      defaultValue={minPrice}
                      className="h-10 w-full rounded-xl border border-brand-border bg-brand-bg px-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="filter-max-price" className="sr-only">
                      Maximum price
                    </label>
                    <input
                      id="filter-max-price"
                      name="maxPrice"
                      type="number"
                      min="0"
                      inputMode="numeric"
                      placeholder="Max $"
                      defaultValue={maxPrice}
                      className="h-10 w-full rounded-xl border border-brand-border bg-brand-bg px-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="h-10 w-full cursor-pointer rounded-xl bg-brand-primary text-xs font-semibold text-white transition-colors hover:bg-brand-primary-hover"
                >
                  Apply Price
                </button>
              </form>

              {/* File Type Filter */}
              <div className="space-y-2.5 border-t border-brand-border pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  File Type
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateParams({ fileType: null })}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      !fileType
                        ? "border-brand-primary bg-brand-primary-soft text-brand-primary"
                        : "border-brand-border bg-brand-bg text-brand-ink hover:border-brand-primary/40"
                    }`}
                  >
                    All
                  </button>
                  {filterOptions.fileTypes.map((ft) => (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => updateParams({ fileType: ft })}
                      className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        fileType === ft
                          ? "border-brand-primary bg-brand-primary-soft text-brand-primary"
                          : "border-brand-border bg-brand-bg text-brand-ink hover:border-brand-primary/40"
                      }`}
                    >
                      {ft}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating Filter */}
              <div className="space-y-2.5 border-t border-brand-border pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Minimum Rating
                </h3>
                <select
                  aria-label="Filter by minimum rating"
                  value={rating}
                  onChange={(e) =>
                    updateParams({ rating: e.target.value || null })
                  }
                  className="h-10 w-full rounded-xl border border-brand-border bg-brand-bg px-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
                >
                  {RATING_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* Products Grid & Pagination */}
          <div className="lg:col-span-9">
            {errorMsg ? (
              <div className="rounded-2xl border border-brand-border bg-brand-surface p-10 text-center">
                <p className="text-sm font-medium text-brand-error">{errorMsg}</p>
              </div>
            ) : isLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex h-96 animate-pulse flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface"
                  >
                    <div className="aspect-16/10 w-full bg-brand-border/60" />
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <div className="h-4 w-24 rounded-full bg-brand-border/70" />
                      <div className="h-5 w-4/5 rounded-lg bg-brand-border/70" />
                      <div className="mt-auto h-10 w-full rounded-xl bg-brand-border/60" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-surface px-6 py-16 text-center">
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
                  <PackageSearch className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                  No matching products found
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-brand-muted">
                  Try adjusting your search keywords, price range, or category
                  filters to discover more digital assets.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Reset All Filters</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product, index) => (
                    <ProductCard
                      key={product._id || product.slug || index}
                      product={product}
                      index={index}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <nav
                    aria-label="Products pagination"
                    className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-brand-border pt-6"
                  >
                    <p className="text-sm text-brand-muted">
                      Page{" "}
                      <span className="font-semibold text-brand-ink">
                        {pagination.page}
                      </span>{" "}
                      of{" "}
                      <span className="font-semibold text-brand-ink">
                        {pagination.totalPages}
                      </span>
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={pagination.page <= 1}
                        onClick={() =>
                          updateParams(
                            { page: String(pagination.page - 1) },
                            false
                          )
                        }
                        className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-brand-border bg-brand-surface px-3.5 text-sm font-medium text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Previous</span>
                      </button>

                      {Array.from(
                        { length: pagination.totalPages },
                        (_, i) => i + 1
                      ).map((pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() =>
                            updateParams({ page: String(pageNum) }, false)
                          }
                          aria-current={
                            pageNum === pagination.page ? "page" : undefined
                          }
                          className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-sm font-semibold transition-colors ${
                            pageNum === pagination.page
                              ? "bg-brand-primary text-white shadow-xs"
                              : "border border-brand-border bg-brand-surface text-brand-ink hover:border-brand-primary/40 hover:bg-brand-primary-soft"
                          }`}
                        >
                          {pageNum}
                        </button>
                      ))}

                      <button
                        type="button"
                        disabled={pagination.page >= pagination.totalPages}
                        onClick={() =>
                          updateParams(
                            { page: String(pagination.page + 1) },
                            false
                          )
                        }
                        className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border border-brand-border bg-brand-surface px-3.5 text-sm font-medium text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
