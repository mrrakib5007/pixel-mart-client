"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Globe,
  Layers,
  Loader2,
  Phone,
  Rocket,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";
import { apiUrl } from "@/lib/api";
import { authClient, type AuthUserRole } from "@/lib/auth-client";

interface SellerApplication {
  _id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  primaryCategory: string;
  storeDescription: string;
  portfolioUrl: string | null;
  contactPhone: string | null;
  status: "Pending" | "Approved" | "Rejected";
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

const FALLBACK_CATEGORIES = [
  "Website Templates",
  "UI Kits & Design",
  "Source Code",
  "AI & Automation",
  "Marketing Tools",
  "VPN & Security",
  "Creative Software",
  "Productivity Tools",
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

export default function BecomeSellerClient() {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const user = session?.user as
    | { id: string; name: string; email: string; role?: AuthUserRole; status?: string }
    | undefined;
  const userRole = (user?.role || "Buyer") as AuthUserRole;

  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loadedForUserId, setLoadedForUserId] = useState<string | null>(null);
  const [isManualLoading, setIsManualLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const isLoadingApp =
    isManualLoading ||
    Boolean(user && userRole === "Buyer" && loadedForUserId !== user.id);
  const [categories, setCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [isReapplying, setIsReapplying] = useState(false);

  // Application form fields
  const [storeName, setStoreName] = useState("");
  const [primaryCategory, setPrimaryCategory] = useState(FALLBACK_CATEGORIES[0]);
  const [storeDescription, setStoreDescription] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    storeName?: string;
    primaryCategory?: string;
    storeDescription?: string;
    portfolioUrl?: string;
    contactPhone?: string;
    agreedToTerms?: string;
  }>({});

  // Load live categories for dropdown
  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl("/api/products/categories"), { signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json?.data) && json.data.length > 0) {
          const names = json.data
            .map((item: { name?: string }) => item.name)
            .filter(Boolean) as string[];
          if (names.length > 0) {
            setCategories(names);
            setPrimaryCategory((prev) => (names.includes(prev) ? prev : names[0]));
          }
        }
      })
      .catch(() => {
        // Keep fallback categories if request fails
      });
    return () => controller.abort();
  }, []);

  const fetchApplication = useCallback(async (signal?: AbortSignal) => {
    const res = await fetch(apiUrl("/api/buyer/seller-application"), {
      credentials: "include",
      signal,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.message || "Failed to check seller application.");
    }
    return (json.data || null) as SellerApplication | null;
  }, []);

  // Fetch application status only when logged in as Buyer
  useEffect(() => {
    if (isSessionPending || !user || userRole !== "Buyer") return;

    const controller = new AbortController();
    fetchApplication(controller.signal)
      .then((data) => {
        setApplication(data);
        setLoadError(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setLoadError((err as Error).message || "Unable to load application status.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadedForUserId(user.id);
        }
      });

    return () => controller.abort();
  }, [isSessionPending, user, userRole, fetchApplication]);

  const handleRetry = async () => {
    setIsManualLoading(true);
    setLoadError(null);
    try {
      const data = await fetchApplication();
      setApplication(data);
      if (user) setLoadedForUserId(user.id);
    } catch (err) {
      setLoadError((err as Error).message || "Unable to load application status.");
    } finally {
      setIsManualLoading(false);
    }
  };

  const startReapply = () => {
    if (application) {
      setStoreName(application.storeName || "");
      setPrimaryCategory(application.primaryCategory || categories[0]);
      setStoreDescription(application.storeDescription || "");
      setPortfolioUrl(application.portfolioUrl || "");
      setContactPhone(application.contactPhone || "");
    }
    setAgreedToTerms(false);
    setFieldErrors({});
    setIsReapplying(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors: typeof fieldErrors = {};
    const trimmedStore = storeName.trim();
    const trimmedDesc = storeDescription.trim();
    const trimmedUrl = portfolioUrl.trim();
    const trimmedPhone = contactPhone.trim();

    if (trimmedStore.length < 3 || trimmedStore.length > 60) {
      errors.storeName = "Store name must be between 3 and 60 characters.";
    }
    if (!primaryCategory) {
      errors.primaryCategory = "Please select a primary category.";
    }
    if (trimmedDesc.length < 20 || trimmedDesc.length > 500) {
      errors.storeDescription =
        "Store description must be between 20 and 500 characters.";
    }
    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          errors.portfolioUrl = "URL must start with http:// or https://.";
        }
      } catch {
        errors.portfolioUrl = "Please enter a valid portfolio or website URL.";
      }
    }
    if (trimmedPhone.length > 30) {
      errors.contactPhone = "Contact phone cannot exceed 30 characters.";
    }
    if (!agreedToTerms) {
      errors.agreedToTerms =
        "Please accept the creator guidelines to submit your application.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    try {
      const res = await fetch(apiUrl("/api/buyer/seller-application"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: trimmedStore,
          primaryCategory,
          storeDescription: trimmedDesc,
          portfolioUrl: trimmedUrl,
          contactPhone: trimmedPhone,
          agreedToTerms,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.data) {
        throw new Error(json.message || "Failed to submit application.");
      }

      setApplication(json.data as SellerApplication);
      setIsReapplying(false);
      toast.success("Application submitted! Review takes up to 48 hours.");
    } catch (err) {
      toast.error((err as Error).message || "Could not submit application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-jakarta text-3xl font-extrabold tracking-tight text-brand-ink sm:text-4xl">
            Become a Seller on PixelMart
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
            Open your digital storefront, publish templates, source code, UI kits,
            or software tools, and keep 90% of every verified sale.
          </p>
        </div>

        {/* Main 2-Column Content */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Benefits Column */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
              <h2 className="font-jakarta text-lg font-bold text-brand-ink">
                Why creators choose PixelMart
              </h2>
              <ul className="mt-5 space-y-4">
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <DollarSign className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-brand-ink">
                      Keep 90% of every sale
                    </p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      Simple 10% platform fee with clear earnings tracking per order.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-brand-ink">
                      Verified Stripe payments
                    </p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      Downloads unlock only after server-verified payment confirmation.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary">
                    <Rocket className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-brand-ink">
                      48-hour application review
                    </p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      Once approved by an Admin, your account upgrades to Seller automatically.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs">
              <h3 className="font-jakarta text-sm font-bold text-brand-ink">
                How approval works
              </h3>
              <ol className="mt-3 space-y-2.5 text-xs text-brand-muted">
                <li>1. Submit your store name, category, and portfolio details.</li>
                <li>2. Admin reviews your application (Pending status).</li>
                <li>3. Once approved, access your Seller Dashboard and list products.</li>
              </ol>
            </div>
          </aside>

          {/* Right Action / Status / Form Column */}
          <section className="lg:col-span-7">
            {/* Loading Session */}
            {isSessionPending && (
              <div className="flex min-h-80 items-center justify-center rounded-2xl border border-brand-border bg-white p-8 shadow-xs">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
                  <p className="text-sm text-brand-muted">Checking your account...</p>
                </div>
              </div>
            )}

            {/* Guest View */}
            {!isSessionPending && !user && (
              <div className="rounded-2xl border border-brand-border bg-white p-8 text-center shadow-xs">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
                  <Store className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-jakarta text-xl font-bold text-brand-ink">
                  Sign in to submit your Seller Application
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
                  You need a logged-in PixelMart Buyer account to apply as a Seller
                  and track your approval status.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href="/login?redirect=/become-seller"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
                  >
                    Login to Apply
                  </Link>
                  <Link
                    href="/register?redirect=/become-seller"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border bg-white px-6 py-2.5 text-sm font-semibold text-brand-ink transition hover:bg-brand-bg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
                  >
                    Create Buyer Account
                  </Link>
                </div>
              </div>
            )}

            {/* Already Seller or Admin */}
            {!isSessionPending && user && userRole !== "Buyer" && (
              <div className="rounded-2xl border border-brand-border bg-white p-8 text-center shadow-xs">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <BadgeCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-jakarta text-xl font-bold text-brand-ink">
                  {userRole === "Seller"
                    ? "You're already a PixelMart seller 🎉"
                    : "You are signed in as an Admin"}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
                  {userRole === "Seller"
                    ? "Manage your products and earnings from your dashboard."
                    : "Admin accounts manage seller applications from the Admin Dashboard."}
                </p>
                <Link
                  href={userRole === "Seller" ? "/dashboard/seller" : "/dashboard/admin"}
                  className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
                >
                  {userRole === "Seller"
                    ? "Open Seller Dashboard"
                    : "Open Admin Dashboard"}
                </Link>
              </div>
            )}

            {/* Logged-in Buyer View */}
            {!isSessionPending && user && userRole === "Buyer" && (
              <>
                {isLoadingApp ? (
                  <div className="space-y-4 rounded-2xl border border-brand-border bg-white p-8 shadow-xs">
                    <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-200" />
                    <div className="h-24 animate-pulse rounded-xl bg-slate-200/70" />
                    <div className="h-32 animate-pulse rounded-xl bg-slate-200/70" />
                  </div>
                ) : loadError ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="text-sm font-semibold text-red-700">{loadError}</p>
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover"
                    >
                      Retry
                    </button>
                  </div>
                ) : application && !isReapplying ? (
                  /* Application Status Card (Pending / Approved / Rejected) */
                  <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                          Application Status
                        </p>
                        <h2 className="mt-1 font-jakarta text-xl font-bold text-brand-ink">
                          {application.storeName}
                        </h2>
                      </div>

                      {application.status === "Pending" && (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-700"
                        >
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Pending Review
                        </span>
                      )}
                      {application.status === "Approved" && (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approved
                        </span>
                      )}
                      {application.status === "Rejected" && (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Rejected
                        </span>
                      )}
                    </div>

                    <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-xs font-semibold text-brand-muted">
                          Primary Category
                        </dt>
                        <dd className="mt-1 font-medium text-brand-ink">
                          {application.primaryCategory}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-brand-muted">
                          Submitted On
                        </dt>
                        <dd className="mt-1 font-medium text-brand-ink">
                          {formatDate(application.createdAt)}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-semibold text-brand-muted">
                          Store Description
                        </dt>
                        <dd className="mt-1 leading-relaxed text-brand-ink">
                          {application.storeDescription}
                        </dd>
                      </div>
                      {application.portfolioUrl && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold text-brand-muted">
                            Portfolio / Website
                          </dt>
                          <dd className="mt-1">
                            <a
                              href={application.portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-brand-primary hover:underline"
                            >
                              {application.portfolioUrl}
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </dd>
                        </div>
                      )}
                    </dl>

                    {application.status === "Pending" && (
                      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-800">
                        Your application is currently being reviewed by our Admin team.
                        Seller Dashboard features will unlock automatically once approved.
                      </div>
                    )}

                    {application.status === "Approved" && (
                      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs font-medium text-emerald-800">
                          Congratulations! Your Seller role is approved. Refresh or sign in
                          again if your dashboard link has not updated yet.
                        </p>
                        <Link
                          href="/dashboard/seller"
                          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-primary-hover"
                        >
                          Open Seller Dashboard
                        </Link>
                      </div>
                    )}

                    {application.status === "Rejected" && (
                      <div className="mt-6 space-y-4 rounded-xl border border-red-200 bg-red-50/70 p-4">
                        <div>
                          <p className="text-xs font-bold text-red-800">
                            Rejection Reason
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-red-700">
                            {application.rejectionReason ||
                              "Your application did not meet our marketplace guidelines at this time."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={startReapply}
                          className="inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        >
                          Update & Apply Again
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Seller Application Form */
                  <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:p-8">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="font-jakarta text-xl font-bold text-brand-ink">
                          Seller Application Form
                        </h2>
                        <p className="mt-1 text-xs text-brand-muted">
                          Applying as <span className="font-semibold">{user.name}</span> (
                          {user.email})
                        </p>
                      </div>
                      {isReapplying && (
                        <button
                          type="button"
                          onClick={() => setIsReapplying(false)}
                          className="text-xs font-semibold text-brand-muted hover:text-brand-ink"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* Store Name */}
                        <div>
                          <label
                            htmlFor="seller-store-name"
                            className="block text-xs font-semibold text-brand-ink"
                          >
                            Store Name <span className="text-red-500">*</span>
                          </label>
                          <div className="relative mt-1.5">
                            <Store
                              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                              aria-hidden="true"
                            />
                            <input
                              id="seller-store-name"
                              type="text"
                              value={storeName}
                              onChange={(e) => {
                                setStoreName(e.target.value);
                                if (fieldErrors.storeName) {
                                  setFieldErrors((prev) => ({
                                    ...prev,
                                    storeName: undefined,
                                  }));
                                }
                              }}
                              placeholder="e.g., PixelCraft Studio"
                              className="min-h-11 w-full rounded-xl border border-brand-border bg-white py-2.5 pr-3.5 pl-10 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                            />
                          </div>
                          {fieldErrors.storeName && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {fieldErrors.storeName}
                            </p>
                          )}
                        </div>

                        {/* Primary Category */}
                        <div>
                          <label
                            htmlFor="seller-primary-category"
                            className="block text-xs font-semibold text-brand-ink"
                          >
                            Primary Category <span className="text-red-500">*</span>
                          </label>
                          <div className="relative mt-1.5">
                            <Layers
                              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                              aria-hidden="true"
                            />
                            <select
                              id="seller-primary-category"
                              value={primaryCategory}
                              onChange={(e) => {
                                setPrimaryCategory(e.target.value);
                                if (fieldErrors.primaryCategory) {
                                  setFieldErrors((prev) => ({
                                    ...prev,
                                    primaryCategory: undefined,
                                  }));
                                }
                              }}
                              className="min-h-11 w-full rounded-xl border border-brand-border bg-white py-2.5 pr-3.5 pl-10 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                            >
                              {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                          {fieldErrors.primaryCategory && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {fieldErrors.primaryCategory}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Store Description */}
                      <div>
                        <label
                          htmlFor="seller-store-description"
                          className="block text-xs font-semibold text-brand-ink"
                        >
                          Store Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          id="seller-store-description"
                          rows={4}
                          value={storeDescription}
                          onChange={(e) => {
                            setStoreDescription(e.target.value);
                            if (fieldErrors.storeDescription) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                storeDescription: undefined,
                              }));
                            }
                          }}
                          placeholder="Describe the digital products you plan to sell and your experience..."
                          className="mt-1.5 w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                        />
                        <div className="mt-1 flex items-center justify-between text-xs">
                          {fieldErrors.storeDescription ? (
                            <span className="font-medium text-red-600">
                              {fieldErrors.storeDescription}
                            </span>
                          ) : (
                            <span className="text-brand-muted">
                              Minimum 20 characters
                            </span>
                          )}
                          <span className="text-brand-muted">
                            {storeDescription.trim().length}/500
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* Portfolio URL */}
                        <div>
                          <label
                            htmlFor="seller-portfolio-url"
                            className="block text-xs font-semibold text-brand-ink"
                          >
                            Portfolio / Website URL
                          </label>
                          <div className="relative mt-1.5">
                            <Globe
                              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                              aria-hidden="true"
                            />
                            <input
                              id="seller-portfolio-url"
                              type="url"
                              value={portfolioUrl}
                              onChange={(e) => {
                                setPortfolioUrl(e.target.value);
                                if (fieldErrors.portfolioUrl) {
                                  setFieldErrors((prev) => ({
                                    ...prev,
                                    portfolioUrl: undefined,
                                  }));
                                }
                              }}
                              placeholder="https://yourportfolio.com"
                              className="min-h-11 w-full rounded-xl border border-brand-border bg-white py-2.5 pr-3.5 pl-10 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                            />
                          </div>
                          {fieldErrors.portfolioUrl && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {fieldErrors.portfolioUrl}
                            </p>
                          )}
                        </div>

                        {/* Contact Phone */}
                        <div>
                          <label
                            htmlFor="seller-contact-phone"
                            className="block text-xs font-semibold text-brand-ink"
                          >
                            Contact Phone
                          </label>
                          <div className="relative mt-1.5">
                            <Phone
                              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                              aria-hidden="true"
                            />
                            <input
                              id="seller-contact-phone"
                              type="text"
                              value={contactPhone}
                              onChange={(e) => {
                                setContactPhone(e.target.value);
                                if (fieldErrors.contactPhone) {
                                  setFieldErrors((prev) => ({
                                    ...prev,
                                    contactPhone: undefined,
                                  }));
                                }
                              }}
                              placeholder="+880 1XXX-XXXXXX"
                              className="min-h-11 w-full rounded-xl border border-brand-border bg-white py-2.5 pr-3.5 pl-10 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                            />
                          </div>
                          {fieldErrors.contactPhone && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              {fieldErrors.contactPhone}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Terms Agreement */}
                      <div>
                        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-brand-muted">
                          <input
                            type="checkbox"
                            checked={agreedToTerms}
                            onChange={(e) => {
                              setAgreedToTerms(e.target.checked);
                              if (fieldErrors.agreedToTerms) {
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  agreedToTerms: undefined,
                                }));
                              }
                            }}
                            className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-primary"
                          />
                          <span>
                            I confirm that my digital products will be original or
                            properly licensed, and I agree to PixelMart&apos;s 10%
                            platform commission per sale.
                          </span>
                        </label>
                        {fieldErrors.agreedToTerms && (
                          <p className="mt-1 text-xs font-medium text-red-600">
                            {fieldErrors.agreedToTerms}
                          </p>
                        )}
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-60"
                        >
                          {isSubmitting ? "Submitting Application..." : "Submit Seller Application"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
