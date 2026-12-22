"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Archive,
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Pencil,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface SellerProductItem {
  _id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription?: string;
  fullDescription?: string;
  thumbnail: string | null;
  price: number;
  discountPrice: number | null;
  fileType?: string;
  fileSize?: string;
  status: "Approved" | "Pending" | "Rejected" | "Archived";
  rejectionReason?: string | null;
  totalSales: number;
  rating: number;
  totalReviews: number;
  createdAt: string;
}

interface StatusCounts {
  All: number;
  Approved: number;
  Pending: number;
  Rejected: number;
  Archived: number;
}

const STATUS_TABS: Array<"All" | "Approved" | "Pending" | "Rejected" | "Archived"> = [
  "All",
  "Approved",
  "Pending",
  "Rejected",
  "Archived",
];

const FALLBACK_CATEGORIES = [
  "Marketing & Sales",
  "AI & Design",
  "VPN & Security",
  "Website Templates",
  "UI Kits & Design",
  "Source Code",
  "Productivity Tools",
  "Creative Software",
  "Graphics & Icons",
  "E-Books & Guides",
];

function formatDate(dateStr?: string): string {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getStatusBadgeClass(status: string): string {
  if (status === "Approved") return "bg-emerald-50 text-emerald-700";
  if (status === "Pending") return "bg-amber-50 text-amber-700";
  if (status === "Rejected") return "bg-red-50 text-red-700";
  return "bg-slate-100 text-slate-600";
}

function getPaginationItems(
  currentPage: number,
  totalPages: number
): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 3 || currentPage >= totalPages - 2) {
    return [1, 2, 3, "...", totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
}

export default function SellerProductsClient() {
  const [products, setProducts] = useState<SellerProductItem[]>([]);
  const [counts, setCounts] = useState<StatusCounts>({
    All: 0,
    Approved: 0,
    Pending: 0,
    Rejected: 0,
    Archived: 0,
  });
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Approved" | "Pending" | "Rejected" | "Archived"
  >("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);

  // Edit product modal state
  const [editTarget, setEditTarget] = useState<SellerProductItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editShortDesc, setEditShortDesc] = useState("");
  const [editFullDesc, setEditFullDesc] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDiscountPrice, setEditDiscountPrice] = useState("");
  const [editFileType, setEditFileType] = useState("");
  const [editFileSize, setEditFileSize] = useState("");
  const [editThumbnail, setEditThumbnail] = useState("");
  const [editError, setEditError] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Archive / Delete state
  const [archivingId, setArchivingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SellerProductItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load categories for Edit modal dropdown
  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl("/api/products/categories"), { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json?.data) && json.data.length > 0) {
          const names = json.data
            .map((c: { name?: string }) => c.name)
            .filter(Boolean) as string[];
          if (names.length > 0) setCategories(names);
        }
      })
      .catch(() => {
        // Keep fallback categories
      });
    return () => controller.abort();
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      status: statusFilter,
      page: String(page),
      limit: "8",
    });
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    fetch(apiUrl(`/api/seller/products?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load products.");
        }
        return json.data;
      })
      .then((data) => {
        setProducts(data.products || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.counts) setCounts(data.counts);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch products.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [statusFilter, debouncedSearch, page, refreshTick]);

  // Lock background page scroll while modal is open
  useEffect(() => {
    if (!editTarget && !deleteTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [editTarget, deleteTarget]);

  const openEditModal = (product: SellerProductItem) => {
    setEditTarget(product);
    setEditName(product.name || "");
    setEditCategory(product.category || categories[0]);
    setEditShortDesc(product.shortDescription || "");
    setEditFullDesc(product.fullDescription || "");
    setEditPrice(String(product.price ?? ""));
    setEditDiscountPrice(
      product.discountPrice !== null && product.discountPrice !== undefined
        ? String(product.discountPrice)
        : ""
    );
    setEditFileType(product.fileType || "ZIP");
    setEditFileSize(product.fileSize || "1 MB");
    setEditThumbnail(product.thumbnail || "");
    setEditError("");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    const trimmedName = editName.trim();
    const trimmedShort = editShortDesc.trim();
    const trimmedFull = editFullDesc.trim();
    const parsedPrice = Number(editPrice);
    const hasDiscount = editDiscountPrice.trim() !== "";
    const parsedDiscount = hasDiscount ? Number(editDiscountPrice) : null;

    if (trimmedName.length < 3) {
      setEditError("Product name must be at least 3 characters.");
      return;
    }
    if (trimmedShort.length < 10) {
      setEditError("Short description must be at least 10 characters.");
      return;
    }
    if (trimmedFull.length < 20) {
      setEditError("Full description must be at least 20 characters.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setEditError("Regular price must be greater than 0.");
      return;
    }
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) ||
        parsedDiscount <= 0 ||
        parsedDiscount >= parsedPrice)
    ) {
      setEditError(
        "Discount price must be greater than 0 and less than regular price."
      );
      return;
    }

    setIsSavingEdit(true);
    setEditError("");
    try {
      const res = await fetch(apiUrl(`/api/seller/products/${editTarget._id}`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          category: editCategory,
          shortDescription: trimmedShort,
          fullDescription: trimmedFull,
          price: parsedPrice,
          discountPrice: parsedDiscount,
          fileType: editFileType.trim(),
          fileSize: editFileSize.trim(),
          thumbnail: editThumbnail.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update product.");
      }

      toast.success(json.message || "Product details updated.");
      setEditTarget(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setEditError((err as Error).message || "Could not update product.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleArchive = async (product: SellerProductItem) => {
    setArchivingId(product._id);
    try {
      const res = await fetch(
        apiUrl(`/api/seller/products/${product._id}/archive`),
        {
          method: "PATCH",
          credentials: "include",
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update visibility.");
      }
      toast.success(json.message || "Product visibility updated.");
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Could not update visibility.");
    } finally {
      setArchivingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const res = await fetch(
        apiUrl(`/api/seller/products/${deleteTarget._id}`),
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to delete product.");
      }
      toast.success("Product deleted.");
      setDeleteTarget(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Could not delete product.");
    } finally {
      setIsDeleting(false);
    }
  };

  const modalCategories = Array.from(
    new Set([editCategory, ...categories].filter(Boolean))
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            My Products
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            View, edit, archive, or remove your digital product listings.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-brand-primary-soft px-4 py-2 text-xs font-semibold text-brand-primary">
          <Package className="h-4 w-4" aria-hidden="true" />
          {counts.All} Total Listings
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setIsLoading(true);
                setStatusFilter(tab);
                setPage(1);
              }}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                statusFilter === tab
                  ? "bg-brand-primary text-white"
                  : "bg-brand-bg text-brand-muted hover:text-brand-ink"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  statusFilter === tab
                    ? "bg-white/20 text-white"
                    : "bg-slate-200/70 text-brand-ink"
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search your products..."
            aria-label="Search your products"
            className="min-h-10 w-full rounded-xl border border-brand-border bg-white py-2 pr-9 pl-9 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-brand-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Table / Loading / Error / Empty State */}
      {isLoading ? (
        <div className="space-y-3 rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-200/70" />
          ))}
        </div>
      ) : errorMsg ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-semibold text-red-700">{errorMsg}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setRefreshTick((t) => t + 1);
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <Package className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
            No products found
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-brand-muted">
            {debouncedSearch || statusFilter !== "All"
              ? "Try adjusting your search keyword or status filter."
              : "You have not listed any digital products yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {products.map((product) => {
              const hasDiscount =
                product.discountPrice !== null &&
                product.discountPrice !== undefined &&
                product.discountPrice < product.price;
              const displayPrice = hasDiscount
                ? product.discountPrice
                : product.price;
              const isArchived = product.status === "Archived";

              return (
                <div key={product._id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-slate-100">
                      {product.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.thumbnail}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                          Asset
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-bold text-brand-ink">
                          {product.name}
                        </p>
                        <span
                          className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            product.status
                          )}`}
                        >
                          {product.status}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-brand-muted">
                        {product.category}
                      </p>
                      {product.status === "Rejected" &&
                        product.rejectionReason && (
                          <p className="mt-1 text-[11px] leading-snug text-red-600">
                            Reason: {product.rejectionReason}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-muted">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-brand-ink">
                        ${displayPrice}
                      </span>
                      <span>{product.totalSales || 0} sales</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {product.rating > 0 ? product.rating.toFixed(1) : "0.0"}
                      </span>
                    </div>
                    <span>{formatDate(product.createdAt)}</span>
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <Link
                      href={`/products/${product.slug}`}
                      title="View product details"
                      aria-label={`View details for ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      title="Edit product details"
                      aria-label={`Edit ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={archivingId === product._id}
                      onClick={() => handleToggleArchive(product)}
                      title={
                        isArchived
                          ? "Restore to store"
                          : "Archive (hide from store)"
                      }
                      aria-label={
                        isArchived
                          ? `Restore ${product.name} to store`
                          : `Archive ${product.name} from store`
                      }
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-50 ${
                        isArchived
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-amber-200 bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isArchived ? (
                        <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Archive className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      title="Delete product"
                      aria-label={`Delete ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-195 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Sales</th>
                  <th className="px-4 py-3.5">Rating</th>
                  <th className="px-4 py-3.5">Added</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {products.map((product) => {
                  const hasDiscount =
                    product.discountPrice !== null &&
                    product.discountPrice !== undefined &&
                    product.discountPrice < product.price;
                  const displayPrice = hasDiscount
                    ? product.discountPrice
                    : product.price;
                  const isArchived = product.status === "Archived";

                  return (
                    <tr
                      key={product._id}
                      className="transition hover:bg-brand-bg/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-brand-border bg-slate-100">
                            {product.thumbnail ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.thumbnail}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                                Asset
                              </div>
                            )}
                          </div>
                          <span className="max-w-52 truncate font-semibold text-brand-ink">
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {product.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-brand-ink">
                            ${displayPrice}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs text-slate-400 line-through">
                              ${product.price}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                            product.status
                          )}`}
                        >
                          {product.status}
                        </span>
                        {product.status === "Rejected" &&
                          product.rejectionReason && (
                            <p className="mt-1 max-w-44 text-[11px] leading-snug text-red-600">
                              Reason: {product.rejectionReason}
                            </p>
                          )}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-brand-ink">
                        {product.totalSales || 0}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {product.rating > 0 ? product.rating.toFixed(1) : "0.0"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {formatDate(product.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/products/${product.slug}`}
                            title="View product details"
                            aria-label={`View details for ${product.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            title="Edit product details"
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            disabled={archivingId === product._id}
                            onClick={() => handleToggleArchive(product)}
                            title={
                              isArchived
                                ? "Restore to store"
                                : "Archive (hide from store)"
                            }
                            aria-label={
                              isArchived
                                ? `Restore ${product.name} to store`
                                : `Archive ${product.name} from store`
                            }
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-50 ${
                              isArchived
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                            }`}
                          >
                            {isArchived ? (
                              <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Archive className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 text-xs text-brand-muted">
              <span>
                Showing page {page} of {totalPages} ({total} products)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink transition hover:bg-brand-bg disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                <div className="flex flex-wrap items-center gap-1">
                  {getPaginationItems(page, totalPages).map((item, idx) =>
                    item === "..." ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-2 py-1 text-xs font-semibold text-brand-muted"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        aria-current={item === page ? "page" : undefined}
                        onClick={() => {
                          if (item === page) return;
                          setIsLoading(true);
                          setPage(item);
                        }}
                        className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                          item === page
                            ? "border-brand-primary bg-brand-primary text-white"
                            : "border-brand-border bg-white text-brand-ink hover:bg-brand-bg"
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink transition hover:bg-brand-bg disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Product Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-product-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h2
                  id="edit-product-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  Edit Product Details
                </h2>
                <p className="mt-0.5 text-xs text-brand-muted">
                  Update listing information for {editTarget.name}. Updating
                  core details returns the product to Pending for Admin review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !isSavingEdit && setEditTarget(null)}
                aria-label="Close edit product modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-slate-100 hover:text-brand-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-prod-name"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    Product Name *
                  </label>
                  <input
                    id="edit-prod-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-prod-category"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    Category *
                  </label>
                  <select
                    id="edit-prod-category"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  >
                    {modalCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-prod-short"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Short Description *
                </label>
                <input
                  id="edit-prod-short"
                  type="text"
                  value={editShortDesc}
                  onChange={(e) => setEditShortDesc(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-prod-full"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Full Description *
                </label>
                <textarea
                  id="edit-prod-full"
                  rows={3}
                  value={editFullDesc}
                  onChange={(e) => setEditFullDesc(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <label
                    htmlFor="edit-prod-price"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    Regular Price ($) *
                  </label>
                  <input
                    id="edit-prod-price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-prod-discount"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    Discount ($)
                  </label>
                  <input
                    id="edit-prod-discount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={editDiscountPrice}
                    onChange={(e) => setEditDiscountPrice(e.target.value)}
                    placeholder="Optional"
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-prod-filetype"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    File Type
                  </label>
                  <input
                    id="edit-prod-filetype"
                    type="text"
                    value={editFileType}
                    onChange={(e) => setEditFileType(e.target.value)}
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-prod-filesize"
                    className="block text-xs font-semibold text-brand-ink"
                  >
                    File Size
                  </label>
                  <input
                    id="edit-prod-filesize"
                    type="text"
                    value={editFileSize}
                    onChange={(e) => setEditFileSize(e.target.value)}
                    className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-prod-thumb"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Thumbnail URL
                </label>
                <input
                  id="edit-prod-thumb"
                  type="url"
                  value={editThumbnail}
                  onChange={(e) => setEditThumbnail(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="mt-1.5 min-h-10 w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              {editError && (
                <p className="text-xs font-medium text-red-600">{editError}</p>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-brand-border pt-4">
                <button
                  type="button"
                  disabled={isSavingEdit}
                  onClick={() => setEditTarget(null)}
                  className="inline-flex min-h-11 items-center rounded-xl border border-brand-border px-4 py-2 text-sm font-semibold text-brand-muted hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-primary-hover disabled:opacity-60"
                >
                  {isSavingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) {
              setDeleteTarget(null);
            }
          }}
        >
          <div className="w-full max-w-sm rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <h2
              id="delete-product-modal-title"
              className="font-jakarta text-lg font-bold text-brand-ink"
            >
              Delete Product?
            </h2>
            <p className="mt-2 text-sm text-brand-muted">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-brand-ink">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="inline-flex min-h-11 items-center rounded-xl border border-brand-border px-4 py-2 text-sm font-semibold text-brand-muted transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-11 items-center rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
