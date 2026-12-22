"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  Calendar,
  ExternalLink,
  Globe,
  ImagePlus,
  Link2,
  Mail,
  Save,
  ShieldCheck,
  Star,
  Store,
  Upload,
  User,
} from "lucide-react";
import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface SellerProfileData {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  status: string;
  storeName: string;
  primaryCategory: string;
  bio: string;
  phone: string;
  country: string;
  portfolioUrl: string;
  isVerifiedSeller: boolean;
  createdAt: string | null;
}

interface ApprovedProduct {
  _id: string;
  name: string;
  slug: string;
  category: string;
  thumbnail: string | null;
  price: number;
  discountPrice: number | null;
  rating: number;
  totalSales: number;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "S"
  );
}

export default function SellerProfileClient() {
  const [profile, setProfile] = useState<SellerProfileData | null>(null);
  const [approvedProducts, setApprovedProducts] = useState<ApprovedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Editable fields
  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [primaryCategory, setPrimaryCategory] = useState("");
  const [image, setImage] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const [photoMode, setPhotoMode] = useState<"url" | "upload">("url");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchProfile = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/seller/profile"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok || !json.data?.profile) {
      throw new Error(json.message || "Failed to load seller profile.");
    }
    return json.data as {
      profile: SellerProfileData;
      approvedProducts: ApprovedProduct[];
    };
  }, []);

  const applyData = useCallback(
    (resData: { profile: SellerProfileData; approvedProducts: ApprovedProduct[] }) => {
      const p = resData.profile;
      setProfile(p);
      setApprovedProducts(resData.approvedProducts || []);
      setName(p.name || "");
      setStoreName(p.storeName || "");
      setPrimaryCategory(p.primaryCategory || "");
      setImage(p.image || "");
      setBio(p.bio || "");
      setPhone(p.phone || "");
      setCountry(p.country || "");
      setPortfolioUrl(p.portfolioUrl || "");
      setImgFailed(false);
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProfile(controller.signal)
      .then((resData) => {
        applyData(resData);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch profile.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });
    return () => controller.abort();
  }, [fetchProfile, applyData]);

  const handleRetry = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const resData = await fetchProfile();
      applyData(resData);
    } catch (err) {
      setErrorMsg((err as Error).message || "Unable to fetch profile.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5MB or smaller.");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(apiUrl("/api/upload"), {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json();
      const uploadedUrl = json.data?.url || json.url;
      if (!res.ok || !uploadedUrl) {
        throw new Error(json.message || "Photo upload failed.");
      }

      setImage(uploadedUrl);
      setImgFailed(false);
      toast.success("Photo uploaded. Click Save Profile to apply.");
    } catch (err) {
      toast.error((err as Error).message || "Photo upload failed.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedStore = storeName.trim();
    const trimmedImage = image.trim();
    const trimmedPortfolio = portfolioUrl.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      nextErrors.name = "Full name must be between 2 and 80 characters.";
    }
    if (trimmedStore.length < 2 || trimmedStore.length > 60) {
      nextErrors.storeName = "Store name must be between 2 and 60 characters.";
    }
    if (trimmedImage) {
      try {
        const parsed = new URL(trimmedImage);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          nextErrors.image = "Photo URL must start with http:// or https://.";
        }
      } catch {
        nextErrors.image = "Please enter a valid photo URL.";
      }
    }
    if (trimmedPortfolio) {
      try {
        const parsed = new URL(trimmedPortfolio);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          nextErrors.portfolioUrl = "URL must start with http:// or https://.";
        }
      } catch {
        nextErrors.portfolioUrl = "Please enter a valid website URL.";
      }
    }
    if (bio.trim().length > 400) {
      nextErrors.bio = "Bio cannot exceed 400 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    setErrors({});
    try {
      const res = await fetch(apiUrl("/api/seller/profile"), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          storeName: trimmedStore,
          primaryCategory: primaryCategory.trim(),
          image: trimmedImage,
          bio: bio.trim(),
          phone: phone.trim(),
          country: country.trim(),
          portfolioUrl: trimmedPortfolio,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update seller profile.");
      }

      try {
        await authClient.updateUser({
          name: trimmedName,
          image: trimmedImage || undefined,
        });
      } catch {
        // Ignore session sync fallback
      }

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              name: trimmedName,
              storeName: trimmedStore,
              primaryCategory: primaryCategory.trim(),
              image: trimmedImage || null,
              bio: bio.trim(),
              phone: phone.trim(),
              country: country.trim(),
              portfolioUrl: trimmedPortfolio,
            }
          : prev
      );
      toast.success("Seller profile updated.");
    } catch (err) {
      toast.error((err as Error).message || "Could not update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-slate-200/70" />
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200/70 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (errorMsg || !profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-semibold text-red-700">
          {errorMsg || "Unable to load profile."}
        </p>
        <button
          type="button"
          onClick={handleRetry}
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const previewUrl = image.trim();
  const showPreviewImg = Boolean(previewUrl && !imgFailed);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
        <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
          Seller Profile & Storefront
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Manage your public creator store details and view your approved listings.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Public Store Summary */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-brand-border bg-white p-6 text-center shadow-xs">
            <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-brand-primary/25 bg-brand-primary-soft text-2xl font-bold text-brand-primary">
              {showPreviewImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={storeName || profile.storeName}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{getInitials(storeName || profile.storeName)}</span>
              )}
            </div>

            <h2 className="mt-4 font-jakarta text-lg font-bold text-brand-ink">
              {storeName.trim() || profile.storeName}
            </h2>
            <p className="text-xs font-medium text-brand-muted">
              {name.trim() || profile.name}
            </p>
            <p className="mt-0.5 break-all text-xs text-slate-400">
              {profile.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-primary-soft px-3 py-1 text-xs font-semibold text-brand-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                {profile.role}
              </span>
              {profile.isVerifiedSeller && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified Creator
                </span>
              )}
            </div>

            {bio.trim() && (
              <p className="mt-4 border-t border-brand-border pt-4 text-xs leading-relaxed text-brand-muted">
                {bio.trim()}
              </p>
            )}

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-brand-muted">
              <Calendar className="h-3.5 w-3.5" />
              <span>Joined {formatDate(profile.createdAt)}</span>
            </div>
          </div>
        </aside>

        {/* Right Edit Form */}
        <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs lg:col-span-2">
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            Storefront Settings
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="seller-prof-store"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Store Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Store className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="seller-prof-store"
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-brand-border py-2.5 pr-3.5 pl-10 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                {errors.storeName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.storeName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-prof-name"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Owner Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="seller-prof-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-brand-border py-2.5 pr-3.5 pl-10 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-prof-email"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="seller-prof-email"
                    type="email"
                    value={profile.email}
                    disabled
                    readOnly
                    className="min-h-11 w-full cursor-not-allowed rounded-xl border border-brand-border bg-slate-50 py-2.5 pr-3.5 pl-10 text-sm text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="seller-prof-category"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Primary Specialty
                </label>
                <input
                  id="seller-prof-category"
                  type="text"
                  value={primaryCategory}
                  onChange={(e) => setPrimaryCategory(e.target.value)}
                  placeholder="e.g., AI & Design"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>
            </div>

            {/* Profile Photo */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="seller-prof-photo"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Store Logo / Avatar
                </label>
                <div className="inline-flex rounded-xl border border-brand-border bg-brand-bg p-1">
                  <button
                    type="button"
                    onClick={() => setPhotoMode("url")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      photoMode === "url"
                        ? "bg-brand-primary text-white"
                        : "text-brand-muted"
                    }`}
                  >
                    <Link2 className="h-3 w-3" /> Image Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoMode("upload")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      photoMode === "upload"
                        ? "bg-brand-primary text-white"
                        : "text-brand-muted"
                    }`}
                  >
                    <Upload className="h-3 w-3" /> Upload
                  </button>
                </div>
              </div>

              {photoMode === "url" ? (
                <input
                  id="seller-prof-photo"
                  type="url"
                  value={image}
                  onChange={(e) => {
                    setImage(e.target.value);
                    setImgFailed(false);
                  }}
                  placeholder="https://i.ibb.co/..."
                  className="mt-2 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              ) : (
                <label className="mt-2 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-primary/40 bg-brand-primary-soft/50 px-4 py-3 text-xs font-semibold text-brand-primary hover:bg-brand-primary-soft">
                  <ImagePlus className="h-4 w-4" />
                  <span>
                    {isUploadingPhoto
                      ? "Uploading photo..."
                      : "Choose JPG, PNG, or WEBP (Max 5MB)"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isUploadingPhoto}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              )}
              {errors.image && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.image}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="seller-prof-phone"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Phone
                </label>
                <input
                  id="seller-prof-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-prof-country"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Country
                </label>
                <input
                  id="seller-prof-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="seller-prof-portfolio"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Website / Portfolio
                </label>
                <div className="relative mt-1.5">
                  <Globe className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="seller-prof-portfolio"
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://..."
                    className="min-h-11 w-full rounded-xl border border-brand-border py-2.5 pr-3.5 pl-10 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                  />
                </div>
                {errors.portfolioUrl && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.portfolioUrl}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="seller-prof-bio"
                className="block text-xs font-semibold text-brand-ink"
              >
                Store Bio
              </label>
              <textarea
                id="seller-prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
              {errors.bio && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.bio}
                </p>
              )}
            </div>

            <div className="flex justify-end border-t border-brand-border pt-4">
              <button
                type="submit"
                disabled={isSaving || isUploadingPhoto}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {isSaving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Approved Public Product Listings */}
      <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-jakarta text-lg font-bold text-brand-ink">
              Approved Storefront Products ({approvedProducts.length})
            </h2>
            <p className="text-xs text-brand-muted">
              Live digital assets currently visible to buyers on PixelMart
            </p>
          </div>
          <Link
            href="/dashboard/seller/products"
            className="text-xs font-semibold text-brand-primary hover:underline"
          >
            Manage All
          </Link>
        </div>

        {approvedProducts.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-brand-border p-6 text-center text-sm text-brand-muted">
            You do not have any approved products yet.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {approvedProducts.map((item) => {
              const displayPrice =
                item.discountPrice && item.discountPrice < item.price
                  ? item.discountPrice
                  : item.price;

              return (
                <Link
                  key={item._id}
                  href={`/products/${item.slug}`}
                  className="group overflow-hidden rounded-xl border border-brand-border bg-white transition hover:-translate-y-0.5 hover:border-brand-primary/40"
                >
                  <div className="aspect-16/10 bg-slate-100">
                    {item.thumbnail ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] font-semibold text-brand-primary">
                      {item.category}
                    </p>
                    <p className="mt-1 flex items-center justify-between gap-1 truncate text-sm font-bold text-brand-ink group-hover:text-brand-primary">
                      <span className="truncate">{item.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-brand-ink">
                        ${displayPrice}
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand-muted">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {item.rating > 0 ? item.rating.toFixed(1) : "0.0"} ({item.totalSales || 0} sold)
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
