"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "Buyer" | "Seller" | "Admin";
  status: "Active" | "Blocked";
  phone?: string;
  country?: string;
  bio?: string;
  storeName?: string;
  primaryCategory?: string;
  createdAt?: string | null;
}

interface RoleCounts {
  All: number;
  Buyer: number;
  Seller: number;
  Admin: number;
}

const ROLE_TABS: Array<"All" | "Buyer" | "Seller" | "Admin"> = [
  "All",
  "Buyer",
  "Seller",
  "Admin",
];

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

function getRoleBadgeClass(role: string): string {
  if (role === "Admin") return "bg-indigo-50 text-indigo-700";
  if (role === "Seller") return "bg-brand-primary-soft text-brand-primary";
  return "bg-slate-100 text-slate-700";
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

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

function UserAvatar({
  name,
  image,
}: {
  name: string;
  image?: string | null;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(image && failedSrc !== image);

  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand-primary/20 bg-brand-primary-soft text-xs font-bold text-brand-primary">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image as string}
          alt={name}
          onError={() => setFailedSrc(image || null)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </span>
  );
}

export default function AdminUsersClient() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [counts, setCounts] = useState<RoleCounts>({
    All: 0,
    Buyer: 0,
    Seller: 0,
    Admin: 0,
  });
  const [roleFilter, setRoleFilter] = useState<"All" | "Buyer" | "Seller" | "Admin">(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Blocked">(
    "All"
  );
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Modals & action states
  const [viewUser, setViewUser] = useState<AdminUserRow | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUserRow | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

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
      role: roleFilter,
      status: statusFilter,
      page: String(page),
      limit: "10",
    });
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    fetch(apiUrl(`/api/admin/users?${params.toString()}`), {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.data) {
          throw new Error(json.message || "Failed to load users.");
        }
        return json.data;
      })
      .then((data) => {
        setUsers(data.users || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.counts) setCounts(data.counts);
        setErrorMsg(null);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setErrorMsg((err as Error).message || "Unable to fetch users.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [roleFilter, statusFilter, debouncedSearch, page, refreshTick]);

  // Lock background scroll while modal is open
  useEffect(() => {
    if (!viewUser && !statusTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [viewUser, statusTarget]);

  const handleRoleChange = async (
    userRow: AdminUserRow,
    nextRole: "Buyer" | "Seller" | "Admin"
  ) => {
    if (userRow.role === nextRole) return;
    setUpdatingRoleId(userRow.id);
    try {
      const res = await fetch(apiUrl(`/api/admin/users/${userRow.id}/role`), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update role.");
      }
      toast.success(json.message || "User role updated.");
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Could not update role.");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleConfirmStatusToggle = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === "Blocked" ? "Active" : "Blocked";
    setIsUpdatingStatus(true);
    try {
      const res = await fetch(
        apiUrl(`/api/admin/users/${statusTarget.id}/status`),
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to update status.");
      }
      toast.success(json.message || "Account status updated.");
      setStatusTarget(null);
      setRefreshTick((t) => t + 1);
    } catch (err) {
      toast.error((err as Error).message || "Could not update status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
            User Management
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            View registered users, manage roles, and block or unblock platform access.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-brand-primary-soft px-4 py-2 text-xs font-semibold text-brand-primary">
          <Users className="h-4 w-4" aria-hidden="true" />
          {counts.All} Total Users
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {ROLE_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setIsLoading(true);
                setRoleFilter(tab);
                setPage(1);
              }}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-primary ${
                roleFilter === tab
                  ? "bg-brand-primary text-white"
                  : "bg-brand-bg text-brand-muted hover:text-brand-ink"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  roleFilter === tab
                    ? "bg-white/20 text-white"
                    : "bg-slate-200/70 text-brand-ink"
                }`}
              >
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) => {
              setIsLoading(true);
              setStatusFilter(e.target.value as "All" | "Active" | "Blocked");
              setPage(1);
            }}
            className="min-h-10 rounded-xl border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-ink focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Blocked">Blocked Only</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name or email..."
              aria-label="Search users by name or email"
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
      </div>

      {/* Users Table */}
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
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-brand-border bg-white p-10 text-center shadow-xs">
          <p className="font-jakarta text-lg font-bold text-brand-ink">
            No users found
          </p>
          <p className="mt-1 text-sm text-brand-muted">
            Try adjusting your role, status, or search filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-xs">
          {/* Mobile Card View */}
          <div className="divide-y divide-brand-border/80 md:hidden">
            {users.map((u) => {
              const isBlocked = u.status === "Blocked";
              return (
                <div key={`${u.id}-m`} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar name={u.name} image={u.image} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-brand-ink">
                          {u.name}
                        </p>
                        <p className="truncate text-xs text-brand-muted">
                          {u.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isBlocked
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Change role for ${u.name}`}
                        value={u.role}
                        disabled={updatingRoleId === u.id}
                        onChange={(e) =>
                          handleRoleChange(
                            u,
                            e.target.value as "Buyer" | "Seller" | "Admin"
                          )
                        }
                        className={`rounded-lg border border-brand-border px-2.5 py-1 text-xs font-semibold ${getRoleBadgeClass(
                          u.role
                        )}`}
                      >
                        <option value="Buyer">Buyer</option>
                        <option value="Seller">Seller</option>
                        <option value="Admin">Admin</option>
                      </select>
                      <span className="text-[11px] text-brand-muted">
                        {formatDate(u.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setViewUser(u)}
                        aria-label={`View details for ${u.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatusTarget(u)}
                        className={`inline-flex min-h-9 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          isBlocked
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {isBlocked ? "Unblock" : "Block"}
                      </button>
                    </div>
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
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Account Status</th>
                  <th className="px-4 py-3.5">Registered</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/80">
                {users.map((u) => {
                  const isBlocked = u.status === "Blocked";
                  return (
                    <tr key={u.id} className="transition hover:bg-brand-bg/40">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={u.name} image={u.image} />
                          <span className="font-semibold text-brand-ink">
                            {u.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {u.email}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Change role for ${u.name}`}
                          value={u.role}
                          disabled={updatingRoleId === u.id}
                          onChange={(e) =>
                            handleRoleChange(
                              u,
                              e.target.value as "Buyer" | "Seller" | "Admin"
                            )
                          }
                          className={`rounded-lg border border-brand-border px-2.5 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-50 ${getRoleBadgeClass(
                            u.role
                          )}`}
                        >
                          <option value="Buyer">Buyer</option>
                          <option value="Seller">Seller</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isBlocked
                              ? "bg-red-50 text-red-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-brand-muted">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setViewUser(u)}
                            title="View user details"
                            aria-label={`View details for ${u.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-white text-brand-ink transition hover:border-brand-primary hover:bg-brand-primary-soft hover:text-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setStatusTarget(u)}
                            title={isBlocked ? "Unblock user" : "Block user"}
                            aria-label={
                              isBlocked
                                ? `Unblock ${u.name}`
                                : `Block ${u.name}`
                            }
                            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 ${
                              isBlocked
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-500"
                                : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus:ring-red-500"
                            }`}
                          >
                            {isBlocked ? (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" />
                                Block
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border px-5 py-3.5 text-xs text-brand-muted">
              <span>
                Page {page} of {totalPages} ({total} users)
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

      {/* View User Details Modal */}
      {viewUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-user-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h2
                  id="view-user-modal-title"
                  className="font-jakarta text-lg font-bold text-brand-ink"
                >
                  {viewUser.name}
                </h2>
                <p className="text-xs text-brand-muted">{viewUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                aria-label="Close user details modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted hover:bg-slate-100 hover:text-brand-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-semibold text-brand-muted">Role</dt>
                <dd className="mt-1 font-semibold text-brand-ink">{viewUser.role}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">Status</dt>
                <dd className="mt-1 font-semibold text-brand-ink">{viewUser.status}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">Registered</dt>
                <dd className="mt-1 text-brand-ink">{formatDate(viewUser.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">Country</dt>
                <dd className="mt-1 text-brand-ink">{viewUser.country || "-"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-brand-muted">Phone</dt>
                <dd className="mt-1 text-brand-ink">{viewUser.phone || "-"}</dd>
              </div>
              {viewUser.storeName && (
                <div>
                  <dt className="text-xs font-semibold text-brand-muted">Store Name</dt>
                  <dd className="mt-1 text-brand-ink">{viewUser.storeName}</dd>
                </div>
              )}
              {viewUser.bio && (
                <div className="col-span-2">
                  <dt className="text-xs font-semibold text-brand-muted">Bio</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-brand-muted">
                    {viewUser.bio}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="inline-flex min-h-10 items-center rounded-xl bg-brand-primary px-5 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Block / Unblock Confirmation Modal */}
      {statusTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-modal-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-brand-border bg-white p-6 shadow-xl">
            <h2
              id="status-modal-title"
              className="font-jakarta text-lg font-bold text-brand-ink"
            >
              {statusTarget.status === "Blocked" ? "Unblock User?" : "Block User?"}
            </h2>
            <p className="mt-2 text-sm text-brand-muted">
              {statusTarget.status === "Blocked"
                ? `Restore platform access for ${statusTarget.name} (${statusTarget.email})?`
                : `Blocking ${statusTarget.name} (${statusTarget.email}) will immediately revoke their access to purchasing, selling, uploading, and dashboards.`}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setStatusTarget(null)}
                className="inline-flex min-h-10 items-center rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-muted hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={handleConfirmStatusToggle}
                className={`inline-flex min-h-10 items-center rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60 ${
                  statusTarget.status === "Blocked"
                    ? "bg-brand-primary hover:bg-brand-primary-hover"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isUpdatingStatus
                  ? "Updating..."
                  : statusTarget.status === "Blocked"
                  ? "Confirm Unblock"
                  : "Confirm Block"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
