"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Search,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface SellerApplicationRow {
  _id: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  primaryCategory: string;
  storeDescription: string;
  portfolioUrl?: string | null;
  contactPhone?: string | null;
  status: "Pending" | "Approved" | "Rejected";
  rejectionReason?: string | null;
  createdAt: string;
}

interface StatusCounts {
  All: number;
  Pending: number;
  Approved: number;
  Rejected: number;
}

const STATUS_TABS: Array<"All" | "Pending" | "Approved" | "Rejected"> = [
  "All",
  "Pending",
  "Approved",
  "Rejected",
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
  if (status === "Rejected") return "bg-red-50 text-red-700";
  return "bg-amber-50 text-amber-700";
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

export default function AdminSellersClient() {
  const [applications, setApplications] = useState<SellerApplicationRow[]>([]);
  const [counts, setCounts] = useState<StatusCounts>({
    All: 0,
    Pending: 0,
    Approved: 0,
    Rejected: 0,
  });
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Pending" | "Approved" | "Rejected"
  >("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Review modal state
  const [reviewApp, setReviewApp] = useState<SellerApplicationRow | null>(null);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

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
      limit: "10",
    });
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    fetch(apiUrl(`/api/admin/seller-applications?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load applications.");
        }
        return json.data;
      })
      .then((data) => {
        setApplications(data.applications || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.counts) setCounts(data.counts);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch applications.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [statusFilter, debouncedSearch, page, refreshTick]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!reviewApp) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [reviewApp]);

  const openReviewModal = (app: SellerApplicationRow) => {
    setReviewApp(app);
    setIsRejecting(false);
    setRejectionReason("");
    setReasonError("");
  };

  const handleDecision = async (action: "Approve" | "Reject") => {
    if (!reviewApp) return;

    if (action === "Reject") {
      if (rejectionReason.trim().length < 5) {
        setReasonError("Please provide a rejection reason (at least 5 characters).");
        return;
      }
    }

    setIsProcessing(true);
    setReasonError("");
    try {
      const res = await fetch(
        apiUrl(`/api/admin/seller-applications/${reviewApp._id}`),
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            ...(action === "Reject"
              ? { rejectionReason: rejectionReason.trim() }
              : {}),
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to process application.");
      }
      toast.success(json.message || `Application ${action.toLowerCase()}d.`);
      setReviewApp(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Action failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            Seller Applications
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Review creator applications and approve or reject Seller access.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
          <UserCheck className="h-4 w-4" aria-hidden="true" />
          {counts.Pending} Pending Review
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
            placeholder="Search store or applicant..."
            aria-label="Search seller applications"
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

      {/* Applications Table */}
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
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white"
          >
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <p className="font-jakarta text-lg font-bold text-brand-ink">
            No seller applications found
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            Applications submitted by Buyers will appear here for review.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {applications.map((app) => (
              <div key={`${app._id}-m`} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-ink">
                      {app.storeName}
                    </p>
                    <p className="truncate text-xs text-brand-muted">
                      {app.applicantName} ({app.applicantEmail})
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-brand-muted">
                  <span>
                    {app.primaryCategory} - {formatDate(app.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openReviewModal(app)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Review
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-190 text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg/70 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Store Name</th>
                  <th className="px-4 py-3.5">Applicant</th>
                  <th className="px-4 py-3.5">Primary Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {applications.map((app) => (
                  <tr key={app._id} className="transition hover:bg-brand-bg/40">
                    <td className="px-5 py-3.5 font-semibold text-brand-ink">
                      {app.storeName}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-brand-ink">
                        {app.applicantName}
                      </p>
                      <p className="text-xs text-brand-muted">
                        {app.applicantEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {app.primaryCategory}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-brand-muted">
                      {formatDate(app.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openReviewModal(app)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 text-xs text-brand-muted">
              <span>
                Page {page} of {totalPages} ({total} applications)
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink hover:bg-brand-bg disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                {getPaginationItems(page, totalPages).map((item, idx) =>
                  item === "..." ? (
                    <span key={`e-${idx}`} className="px-2 font-semibold">
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        if (item === page) return;
                        setIsLoading(true);
                        setPage(item);
                      }}
                      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold ${
                        item === page
                          ? "border-brand-primary bg-brand-primary text-white"
                          : "border-brand-border bg-white text-brand-ink hover:bg-brand-bg"
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 font-semibold text-brand-ink hover:bg-brand-bg disabled:opacity-50"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Review Application Modal */}
      {reviewApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-app-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h2
                  id="review-app-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  {reviewApp.storeName}
                </h2>
                <p className="text-xs text-brand-muted">
                  {reviewApp.applicantName} ({reviewApp.applicantEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => !isProcessing && setReviewApp(null)}
                aria-label="Close review modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-slate-100 hover:text-brand-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-brand-muted">
                  Primary Category
                </dt>
                <dd className="mt-1 font-medium text-brand-ink">
                  {reviewApp.primaryCategory}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">
                  Status
                </dt>
                <dd className="mt-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                      reviewApp.status
                    )}`}
                  >
                    {reviewApp.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">
                  Submitted On
                </dt>
                <dd className="mt-1 text-brand-ink">
                  {formatDate(reviewApp.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">
                  Contact Phone
                </dt>
                <dd className="mt-1 text-brand-ink">
                  {reviewApp.contactPhone || "-"}
                </dd>
              </div>
              {reviewApp.portfolioUrl && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-brand-muted">
                    Portfolio / Website
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={reviewApp.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary hover:underline"
                    >
                      {reviewApp.portfolioUrl}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-brand-muted">
                  Store Description
                </dt>
                <dd className="mt-1 rounded-xl bg-brand-bg p-3 text-xs leading-relaxed text-brand-ink">
                  {reviewApp.storeDescription}
                </dd>
              </div>
              {reviewApp.status === "Rejected" && reviewApp.rejectionReason && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-red-700">
                    Rejection Reason
                  </dt>
                  <dd className="mt-1 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                    {reviewApp.rejectionReason}
                  </dd>
                </div>
              )}
            </dl>

            {/* Rejection Reason Input */}
            {isRejecting && (
              <div className="mt-5 space-y-2 border-t border-brand-border pt-4">
                <label
                  htmlFor="seller-app-reject-reason"
                  className="block text-xs font-semibold text-brand-ink"
                >
                  Rejection Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="seller-app-reject-reason"
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => {
                    setRejectionReason(e.target.value);
                    if (reasonError) setReasonError("");
                  }}
                  placeholder="Explain why this seller application is being rejected..."
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
                />
                {reasonError && (
                  <p className="text-xs font-medium text-red-600">{reasonError}</p>
                )}
              </div>
            )}

            {/* Modal Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-brand-border pt-4">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setReviewApp(null)}
                className="inline-flex min-h-10 items-center rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-muted hover:bg-slate-50"
              >
                Close
              </button>

              {reviewApp.status === "Pending" && !isRejecting && (
                <>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setIsRejecting(true)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleDecision("Approve")}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isProcessing ? "Approving..." : "Approve & Upgrade to Seller"}
                  </button>
                </>
              )}

              {reviewApp.status === "Pending" && isRejecting && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleDecision("Reject")}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {isProcessing ? "Rejecting..." : "Confirm Rejection"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
