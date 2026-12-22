"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Heart,
  Loader2,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { apiUrl } from "@/lib/api";
import { useCart } from "@/context/CartContext";

interface WishlistProduct {
  _id: string;
  slug?: string;
  name: string;
  category: string;
  thumbnail: string;
  price: number;
  discountPrice?: number | null;
  sellerName: string;
  fileType?: string;
}

// Buyer dashboard wishlist page for viewing and managing saved products
export default function BuyerWishlistClient() {
  const { addToCart, isInCart } = useCart();
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadWishlist() {
      try {
        const res = await fetch(apiUrl("/api/buyer/wishlist"), {
          credentials: "include",
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          toast.error(json.message || "Failed to load wishlist.");
          return;
        }
        setProducts(json.data?.products || []);
      } catch {
        if (!cancelled) {
          toast.error("Unable to load wishlist.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadWishlist();
    return () => {
      cancelled = true;
    };
  }, [refreshTick]);

  const handleRemove = async (productId: string) => {
    setBusyId(productId);
    try {
      const res = await fetch(
        apiUrl(`/api/buyer/wishlist/${encodeURIComponent(productId)}`),
        { method: "DELETE", credentials: "include" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to remove item.");
        return;
      }
      toast.success("Removed from wishlist.");
      window.dispatchEvent(new Event("pixelmart:wishlist-updated"));
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error("Unable to remove item.");
    } finally {
      setBusyId(null);
    }
  };

  const handleAddToCart = (item: WishlistProduct) => {
    const res = addToCart({
      id: item._id,
      slug: item.slug || item._id,
      name: item.name,
      category: item.category,
      thumbnail: item.thumbnail,
      price: item.price,
      discountPrice: item.discountPrice ?? null,
      sellerName: item.sellerName,
      fileType: item.fileType || "ZIP",
    });
    if (res.added) {
      toast.success("Added to cart!");
    } else {
      toast("Already in your cart.");
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg py-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div>
          <h1 className="font-jakarta text-2xl font-extrabold tracking-tight text-brand-ink sm:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Saved digital products you want to revisit or purchase later.
          </p>
        </div>

      {loading ? (
        <div className="flex min-h-60 items-center justify-center rounded-2xl border border-brand-border bg-brand-surface">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
        </div>
      ) : products.length === 0 ? (
        <div className="flex min-h-65 flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-surface p-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            Your wishlist is empty
          </h2>
          <p className="mt-1 max-w-md text-sm text-brand-muted">
            Click the heart icon on any digital product to save it here for
            quick access.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover"
          >
            <span>Explore Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((item) => {
            const hasDiscount =
              typeof item.discountPrice === "number" &&
              item.discountPrice > 0 &&
              item.discountPrice < item.price;
            const unitPrice = hasDiscount
              ? (item.discountPrice as number)
              : item.price;

            return (
              <article
                key={item._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-xs"
              >
                <Link
                  href={`/products/${item.slug || item._id}`}
                  className="relative aspect-16/10 w-full bg-brand-bg"
                >
                  <Image
                    src={item.thumbnail}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <span className="inline-flex w-fit rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                    {item.category}
                  </span>
                  <Link
                    href={`/products/${item.slug || item._id}`}
                    className="mt-2 line-clamp-2 font-jakarta text-base font-bold text-brand-ink hover:text-brand-primary"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-xs text-brand-muted">
                    by {item.sellerName}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <div>
                      <span className="font-jakarta text-base font-extrabold text-brand-ink">
                        ${unitPrice.toFixed(2)}
                      </span>
                      {hasDiscount && (
                        <span className="ml-1.5 text-xs text-brand-muted line-through">
                          ${item.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(item)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span>{isInCart(item._id) ? "In Cart" : "Add"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => handleRemove(item._id)}
                        aria-label={`Remove ${item.name} from wishlist`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-red-200 bg-red-50 p-2 text-brand-error hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
