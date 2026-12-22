"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  ChevronRight,
  FileCode2,
  HardDrive,
  MessageSquare,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
  User,
  Zap,
} from "lucide-react";
import ProductCard, {
  type ProductCardItem,
} from "@/components/Cards/ProductCard";
import { useCart } from "@/context/CartContext";
import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import WishlistButton from "@/components/Shared/WishlistButton";

interface ProductReviewItem {
  _id?: string;
  reviewerName: string;
  reviewerImage?: string | null;
  rating: number;
  comment: string;
  createdAt?: string;
}

function ReviewerAvatar({
  name,
  image,
}: {
  name: string;
  image?: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(image && !failed);
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U";

  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary text-xs font-bold text-white">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image as string}
          alt={name}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}

interface ProductDetails {
  _id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages?: string[];
  price: number;
  discountPrice?: number | null;
  tags?: string[];
  fileType: string;
  fileSize: string;
  sellerName: string;
  sellerId: string;
  status: string;
  rating: number;
  totalReviews: number;
  totalSales?: number;
  reviews?: ProductReviewItem[];
  updatedAt?: string;
  createdAt?: string;
}

export default function ProductDetailsClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id || "";
  const { data: session } = authClient.useSession();
  const { addToCart, isInCart } = useCart();

  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductCardItem[]>([]);
  const [activeImage, setActiveImage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!productId) return;
    const controller = new AbortController();

    async function fetchProductAndRelated() {
      setIsLoading(true);
      setNotFound(false);

      try {
        const res = await fetch(
          apiUrl(`/api/products/${encodeURIComponent(productId)}`),
          { signal: controller.signal }
        );

        if (res.status === 404) {
          setNotFound(true);
          setProduct(null);
          return;
        }

        if (!res.ok) {
          throw new Error("Failed to load product details");
        }

        const json = await res.json();
        if (!json.data) {
          setNotFound(true);
          return;
        }

        const current: ProductDetails = json.data;
        setProduct(current);
        setActiveImage(current.thumbnail);

        // Fetch 4 related products for "You may also like"
        const relRes = await fetch(
          apiUrl("/api/products?sort=popular&page=1&limit=8"),
          { signal: controller.signal }
        );
        if (relRes.ok) {
          const relJson = await relRes.json();
          const allItems: ProductCardItem[] = Array.isArray(relJson.data)
            ? relJson.data
            : [];
          const filtered = allItems.filter(
            (item) => item.slug !== current.slug && item._id !== current._id
          );
          const sameCategory = filtered.filter(
            (item) => item.category === current.category
          );
          const others = filtered.filter(
            (item) => item.category !== current.category
          );
          setRelatedProducts([...sameCategory, ...others].slice(0, 4));
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setNotFound(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchProductAndRelated();
    return () => controller.abort();
  }, [productId]);

  const handlePurchaseAction = (mode: "buy" | "cart") => {
    if (!product) return;

    const targetSlug = product.slug || productId;
    if (!session?.user) {
      toast.error(
        mode === "buy"
          ? "Please login to buy this product."
          : "Please login to add items to your cart."
      );
      router.push(
        `/login?redirect=${encodeURIComponent(`/products/${targetSlug}`)}`
      );
      return;
    }

    const sessionUser = session.user as {
      id: string;
      role?: string;
      status?: string;
    };

    if (sessionUser.status === "Blocked") {
      toast.error("Your account is blocked.");
      return;
    }

    if ((sessionUser.role || "Buyer") !== "Buyer") {
      toast.error("Only Buyer accounts can purchase products.");
      return;
    }

    if (product.sellerId === sessionUser.id) {
      toast.error("Sellers cannot purchase their own products.");
      return;
    }

    const result = addToCart({
      id: product._id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      thumbnail: product.thumbnail,
      fileType: product.fileType,
      sellerName: product.sellerName,
      price: product.price,
      discountPrice: product.discountPrice,
    });

    if (mode === "buy") {
      router.push("/checkout");
      return;
    }

    if (result.added) {
      toast.success("Added to cart!");
    } else {
      toast("This product is already in your cart.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-bg py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 h-5 w-64 animate-pulse rounded-md bg-brand-border/70" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="aspect-16/10 w-full animate-pulse rounded-2xl bg-brand-border/60" />
            </div>
            <div className="lg:col-span-6">
              <div className="h-96 animate-pulse rounded-2xl bg-brand-surface" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="min-h-[70vh] bg-brand-bg py-16">
        <div className="mx-auto max-w-xl px-4 text-center">
          <div className="rounded-3xl border border-brand-border bg-brand-surface p-10 shadow-xs">
            <h1 className="font-jakarta text-2xl font-extrabold text-brand-ink">
              Product Not Found
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              The digital product you are looking for may have been removed or
              is not currently available.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Explore Products</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set(
      [product.thumbnail, ...(product.previewImages || [])].filter(Boolean)
    )
  );

  const hasDiscount =
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const finalPrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price;
  const discountAmount = hasDiscount ? product.price - finalPrice : 0;
  const discountPercent = hasDiscount
    ? Math.round((discountAmount / product.price) * 100)
    : 0;

  const formattedUpdatedDate = product.updatedAt
    ? new Date(product.updatedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Recently updated";

  const reviewsList = product.reviews || [];
  const starCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = reviewsList.filter(
      (rev) => Math.round(rev.rating) === star
    ).length;
    const pct =
      product.totalReviews > 0 ? (count / product.totalReviews) * 100 : 0;
    return { star, count, pct };
  });

  return (
    <div className="min-h-screen bg-brand-bg py-8 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted sm:text-sm"
        >
          <Link href="/" className="hover:text-brand-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/products" className="hover:text-brand-primary">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link
            href={`/products?category=${encodeURIComponent(product.category)}`}
            className="hover:text-brand-primary"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate font-medium text-brand-ink">
            {product.name}
          </span>
        </nav>

        {/* Top Hero: Left Product Image + Right Product Summary & Actions */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Left: Product Image & Previews */}
          <div className="flex flex-col lg:col-span-7">
            <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-xs lg:min-h-100 lg:flex-1">
              <Image
                src={activeImage || product.thumbnail}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
                priority
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`relative h-16 w-24 cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                      activeImage === imgUrl
                        ? "border-brand-primary shadow-xs"
                        : "border-brand-border opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${product.name} preview ${idx + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Title, Rating, Price, CTAs & Small Seller Card */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-xs sm:p-6">
              <div>
                <Link
                  href={`/products?category=${encodeURIComponent(product.category)}`}
                  className="inline-flex items-center rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-primary hover:text-white"
                >
                  {product.category}
                </Link>

                <h1 className="mt-2.5 font-jakarta text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl">
                  {product.name}
                </h1>

                {/* Rating Row */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div
                    aria-label={`Rated ${product.rating.toFixed(1)} out of 5`}
                    className="flex items-center gap-0.5"
                  >
                    {Array.from({ length: 5 }).map((_, starIdx) => {
                      const filled = starIdx < Math.round(product.rating);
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
                  </div>
                  <span className="text-sm font-bold text-brand-ink">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-sm text-brand-muted">
                    ({product.totalReviews})
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-brand-muted">
                  {product.shortDescription}
                </p>

                {/* Price & Save % */}
                <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-jakarta text-2xl font-extrabold text-brand-ink sm:text-3xl">
                    ${finalPrice.toFixed(2)}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-sm font-medium text-brand-muted line-through sm:text-base">
                        ${product.price.toFixed(2)}
                      </span>
                      <span className="rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-xs font-bold text-brand-primary">
                        Save {discountPercent}%
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Buy Now & Add to Cart Buttons */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handlePurchaseAction("buy")}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 text-sm font-bold text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>Buy Now</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePurchaseAction("cart")}
                  className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-5 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isInCart(product._id) ? "In Cart" : "Add to Cart"}
                  </span>
                </button>
              </div>

              <WishlistButton productId={product._id} variant="button" />
            </div>

            {/* Small Sold By Card */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-surface px-4 py-3.5 shadow-xs sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary-soft text-brand-primary">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-brand-muted">
                    Sold by
                  </p>
                  <div className="flex items-center gap-1">
                    <p className="truncate font-jakarta text-sm font-bold text-brand-ink">
                      {product.sellerName}
                    </p>
                    <BadgeCheck
                      className="h-3.5 w-3.5 shrink-0 text-brand-primary"
                      aria-label="Verified Seller"
                    />
                  </div>
                </div>
              </div>

              <Link
                href={
                  product.sellerId
                    ? `/creators/${encodeURIComponent(product.sellerId)}`
                    : `/products?search=${encodeURIComponent(product.sellerName)}`
                }
                className="inline-flex h-9 shrink-0 items-center rounded-lg border border-brand-border bg-brand-bg px-3 text-xs font-semibold text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary"
              >
                View Store
              </Link>
            </div>
          </div>
        </section>

        {/* About this product */}
        <section
          aria-labelledby="about-product-heading"
          className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs sm:p-8"
        >
          <h2
            id="about-product-heading"
            className="font-jakarta text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl"
          >
            About this product
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-brand-muted sm:text-base">
            {product.fullDescription}
          </p>

          {/* File & Product Specs */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-brand-border pt-6 sm:grid-cols-4">
            <div className="rounded-xl bg-brand-bg/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                <FileCode2
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>File Type</span>
              </div>
              <p className="mt-1 font-jakarta text-sm font-bold text-brand-ink">
                {product.fileType}
              </p>
            </div>

            <div className="rounded-xl bg-brand-bg/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                <HardDrive
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>File Size</span>
              </div>
              <p className="mt-1 font-jakarta text-sm font-bold text-brand-ink">
                {product.fileSize}
              </p>
            </div>

            <div className="rounded-xl bg-brand-bg/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                <Calendar
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Last Updated</span>
              </div>
              <p className="mt-1 font-jakarta text-sm font-bold text-brand-ink">
                {formattedUpdatedDate}
              </p>
            </div>

            <div className="rounded-xl bg-brand-bg/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-brand-muted">
                <ShoppingBag
                  className="h-3.5 w-3.5 text-brand-primary"
                  aria-hidden="true"
                />
                <span>Total Sales</span>
              </div>
              <p className="mt-1 font-jakarta text-sm font-bold text-brand-ink">
                {product.totalSales || 0}
              </p>
            </div>
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-brand-border pt-5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-muted">
                <Tag className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                Tags:
              </span>
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/products?search=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-brand-border bg-brand-bg px-3 py-1 text-xs font-medium text-brand-ink transition-colors hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Customer reviews */}
        <section aria-labelledby="customer-reviews-heading" className="space-y-6">
          <h2
            id="customer-reviews-heading"
            className="font-jakarta text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl"
          >
            Customer reviews
          </h2>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Rating Summary & Breakdown Bars */}
            <div className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs lg:col-span-4">
              <p className="font-jakarta text-4xl font-extrabold tracking-tight text-brand-ink">
                {product.rating.toFixed(1)}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, starIdx) => {
                    const filled = starIdx < Math.round(product.rating);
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
                </div>
                <span className="text-sm font-bold text-brand-ink">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-1 text-xs text-brand-muted">
                {product.totalReviews} verified{" "}
                {product.totalReviews === 1 ? "review" : "reviews"}
              </p>

              {/* 5 to 1 Star Bars */}
              <div className="mt-5 space-y-2.5">
                {starCounts.map(({ star, count, pct }) => (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-3 font-semibold text-brand-ink">
                      {star}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-bg">
                      <div
                        className="h-full rounded-full bg-brand-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-5 text-right text-brand-muted">
                      {count}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-5 border-t border-brand-border pt-4 text-xs text-brand-muted">
                Only verified purchasers can review.
              </p>
            </div>

            {/* Right Individual Review Cards */}
            <div className="space-y-4 lg:col-span-8">
              {reviewsList.length > 0 ? (
                reviewsList.map((rev, idx) => (
                  <article
                    key={rev._id || idx}
                    className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <ReviewerAvatar
                          name={rev.reviewerName}
                          image={rev.reviewerImage}
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-jakarta text-sm font-bold text-brand-ink">
                              {rev.reviewerName}
                            </p>
                            <span className="rounded-full bg-brand-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-primary">
                              Verified purchase
                            </span>
                          </div>
                          {rev.createdAt && (
                            <p className="mt-0.5 text-xs text-brand-muted">
                              {new Date(rev.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`h-3.5 w-3.5 ${
                              starIdx < Math.round(rev.rating)
                                ? "fill-brand-accent text-brand-accent"
                                : "fill-brand-border text-brand-border"
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                        <span className="ml-1 text-xs font-bold text-brand-ink">
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-brand-muted">
                      {rev.comment}
                    </p>
                  </article>
                ))
              ) : (
                <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-surface p-8 text-center shadow-xs">
                  <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
                    <MessageSquare className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-jakarta text-sm font-bold text-brand-ink">
                    No verified reviews yet
                  </h3>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-brand-muted">
                    Verified buyers who purchase this product can submit, edit,
                    or delete their review. Sellers cannot review their own
                    products.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* You may also like (4 Products) */}
        {relatedProducts.length > 0 && (
          <section
            aria-labelledby="related-products-heading"
            className="space-y-6 border-t border-brand-border pt-10"
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                id="related-products-heading"
                className="font-jakarta text-xl font-extrabold tracking-tight text-brand-ink sm:text-2xl"
              >
                You may also like
              </h2>
              <Link
                href="/products"
                className="text-sm font-semibold text-brand-primary hover:text-brand-primary-hover"
              >
                View all products
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item, index) => (
                <ProductCard
                  key={item._id || item.slug || index}
                  product={item}
                  index={index}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
