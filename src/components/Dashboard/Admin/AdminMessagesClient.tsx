"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Mail,
  MailOpen,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

type MessageStatus = "Unread" | "Read" | "Resolved";
type StatusFilter = "All" | MessageStatus;

interface ContactMessageItem {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

interface StatusCounts {
  All: number;
  Unread: number;
  Read: number;
  Resolved: number;
}

const STATUS_BADGE: Record<MessageStatus, string> = {
  Unread: "bg-amber-50 text-amber-700 border-amber-200",
  Read: "bg-blue-50 text-blue-700 border-blue-200",
  Resolved: "bg-brand-primary-soft text-brand-primary border-brand-primary/25",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Admin support inbox for viewing, filtering, resolving, and deleting contact messages
export default function AdminMessagesClient() {
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [counts, setCounts] = useState<StatusCounts>({
    All: 0,
    Unread: 0,
    Read: 0,
    Resolved: 0,
  });
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ContactMessageItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchMessages() {
      try {
        const params = new URLSearchParams({
          status: statusFilter,
          page: String(page),
          limit: "12",
        });
        if (searchQuery) params.set("search", searchQuery);

        const res = await fetch(
          apiUrl(`/api/admin/messages?${params.toString()}`),
          { credentials: "include" }
        );
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok || !json.success) {
          toast.error(json.message || "Failed to load contact messages.");
          return;
        }

        setMessages(json.data.messages || []);
        setTotalPages(json.data.totalPages || 1);
        if (json.data.counts) {
          setCounts(json.data.counts);
        }
      } catch {
        if (!cancelled) {
          toast.error("Unable to load contact messages.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMessages();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, searchQuery, page, refreshTick]);

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [selected]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleUpdateStatus = async (id: string, status: MessageStatus) => {
    setBusyId(id);
    try {
      const res = await fetch(apiUrl(`/api/admin/messages/${id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to update message status.");
        return;
      }
      toast.success(json.message || `Marked as ${status}.`);
      if (selected && selected._id === id) {
        setSelected({ ...selected, status });
      }
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error("Network error while updating status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(apiUrl(`/api/admin/messages/${id}`), {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Failed to delete message.");
        return;
      }
      toast.success("Message deleted.");
      if (selected && selected._id === id) {
        setSelected(null);
      }
      setRefreshTick((t) => t + 1);
    } catch {
      toast.error("Network error while deleting message.");
    } finally {
      setBusyId(null);
    }
  };

  const handleOpenMessage = (item: ContactMessageItem) => {
    setSelected(item);
    if (item.status === "Unread") {
      handleUpdateStatus(item._id, "Read");
    }
  };

  const filterTabs: StatusFilter[] = ["All", "Unread", "Read", "Resolved"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-jakarta text-2xl font-bold text-brand-ink">
          Support Messages
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Review and manage customer inquiries submitted from the Contact
          Support page.
        </p>
      </div>

      {/* Filter pills and search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-brand-primary text-white"
                    : "border border-brand-border bg-brand-bg text-brand-muted hover:text-brand-ink"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-brand-surface text-brand-ink"
                  }`}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full gap-2 lg:w-80"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search sender, email, subject..."
              className="w-full rounded-xl border border-brand-border bg-brand-bg py-2 pl-9 pr-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-brand-border bg-brand-surface">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
        </div>
      ) : messages.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-surface p-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary-soft text-brand-primary">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="font-jakarta text-lg font-bold text-brand-ink">
            No support messages found
          </h2>
          <p className="mt-1 text-sm text-brand-muted">
            Messages submitted on the Contact Support page will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="space-y-3 md:hidden">
            {messages.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-ink">
                      {item.subject}
                    </p>
                    <p className="truncate text-xs text-brand-muted">
                      {item.name} - {item.email}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[item.status]}`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="line-clamp-2 text-xs text-brand-muted">
                  {item.message}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-brand-muted">
                    {formatDate(item.createdAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenMessage(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-brand-border px-2.5 py-1.5 text-xs font-semibold text-brand-ink hover:border-brand-primary/40 hover:text-brand-primary cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => handleDelete(item._id)}
                      aria-label="Delete message"
                      className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-brand-error hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-xs md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-brand-border bg-brand-bg text-xs font-semibold uppercase tracking-wide text-brand-muted">
                <tr>
                  <th className="px-5 py-3.5">Sender</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {messages.map((item) => (
                  <tr key={item._id} className="hover:bg-brand-bg/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-brand-ink">
                        {item.name}
                      </p>
                      <p className="text-xs text-brand-muted">{item.email}</p>
                    </td>
                    <td className="max-w-xs px-5 py-3.5">
                      <p className="truncate font-medium text-brand-ink">
                        {item.subject}
                      </p>
                      <p className="truncate text-xs text-brand-muted">
                        {item.message}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-brand-muted">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenMessage(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-ink hover:border-brand-primary/40 hover:text-brand-primary cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        {item.status !== "Resolved" && (
                          <button
                            type="button"
                            disabled={busyId === item._id}
                            onClick={() =>
                              handleUpdateStatus(item._id, "Resolved")
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-primary-soft px-3 py-1.5 text-xs font-semibold text-brand-primary hover:bg-brand-primary hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Resolve
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item._id}
                          onClick={() => handleDelete(item._id)}
                          aria-label="Delete message"
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-brand-error hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-brand-muted">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-brand-border bg-brand-surface px-3.5 py-1.5 text-xs font-semibold text-brand-ink disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-xl border border-brand-border bg-brand-surface px-3.5 py-1.5 text-xs font-semibold text-brand-ink disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Message details modal (closes only via close button) */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div className="min-w-0">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[selected.status]}`}
                >
                  {selected.status}
                </span>
                <h2 className="mt-2 font-jakarta text-lg font-bold text-brand-ink">
                  {selected.subject}
                </h2>
                <p className="mt-0.5 text-xs text-brand-muted">
                  From {selected.name} ({selected.email}) -{" "}
                  {formatDate(selected.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close message details"
                className="rounded-lg border border-brand-border p-1.5 text-brand-muted hover:text-brand-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-5 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-brand-border bg-brand-bg p-4 text-sm leading-relaxed text-brand-ink">
              {selected.message}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex flex-wrap gap-2">
                {selected.status !== "Resolved" && (
                  <button
                    type="button"
                    disabled={busyId === selected._id}
                    onClick={() =>
                      handleUpdateStatus(selected._id, "Resolved")
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-primary-hover disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Resolved
                  </button>
                )}
                {selected.status !== "Unread" && (
                  <button
                    type="button"
                    disabled={busyId === selected._id}
                    onClick={() => handleUpdateStatus(selected._id, "Unread")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-border px-3.5 py-2 text-xs font-semibold text-brand-ink hover:border-brand-primary/40 disabled:opacity-50 cursor-pointer"
                  >
                    <MailOpen className="h-3.5 w-3.5" />
                    Mark Unread
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-brand-border px-4 py-2 text-xs font-semibold text-brand-muted hover:text-brand-ink cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
