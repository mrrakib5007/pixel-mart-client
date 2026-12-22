"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Heart } from "lucide-react";
import { apiUrl } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface WishlistButtonProps {
  productId: string;
  variant?: "icon" | "button";
  className?: string;
}

// Reusable wishlist toggle button for Buyers on product cards and details
export default function WishlistButton({
  productId,
  variant = "icon",
  className = "",
}: WishlistButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const isBuyer = Boolean(user?.id && user?.role === "Buyer");

  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isBuyer) return;
    let cancelled = false;

    async function loadIds() {
      try {
        const res = await fetch(apiUrl("/api/buyer/wishlist"), {
          credentials: "include",
        });
        const json = await res.json();
        if (!cancelled && res.ok && json.success && Array.isArray(json.data?.productIds)) {
          setSavedIds(json.data.productIds);
        }
      } catch {
        // Ignore silent background wishlist sync failures
      }
    }

    loadIds();
    const onUpdated = () => {
      loadIds();
    };
    window.addEventListener("pixelmart:wishlist-updated", onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("pixelmart:wishlist-updated", onUpdated);
    };
  }, [isBuyer]);

  const isSaved = isBuyer && savedIds.includes(productId);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user?.id) {
      router.push(`/login?redirect=${encodeURIComponent(pathname || "/products")}`);
      return;
    }

    if (user.role !== "Buyer") {
      toast("Only Buyers can save products to wishlist.");
      return;
    }

    setBusy(true);
    try {
      if (isSaved) {
        const res = await fetch(
          apiUrl(`/api/buyer/wishlist/${encodeURIComponent(productId)}`),
          { method: "DELETE", credentials: "include" }
        );
        const json = await res.json();
        if (!res.ok || !json.success) {
          toast.error(json.message || "Failed to remove from wishlist.");
          return;
        }
        toast.success("Removed from wishlist.");
      } else {
        const res = await fetch(apiUrl("/api/buyer/wishlist"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ productId }),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          toast.error(json.message || "Failed to add to wishlist.");
          return;
        }
        toast.success("Saved to wishlist!");
      }
      window.dispatchEvent(new Event("pixelmart:wishlist-updated"));
    } catch {
      toast.error("Unable to update wishlist right now.");
    } finally {
      setBusy(false);
    }
  };

  if (variant === "button") {
    return (
      <button
        type="button"
        disabled={busy}
        onClick={handleToggle}
        className={`mt-2.5 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors disabled:opacity-60 ${
          isSaved
            ? "border-rose-200 bg-rose-50 text-rose-600"
            : "border-brand-border bg-brand-bg text-brand-ink hover:border-brand-primary/40 hover:text-brand-primary"
        } ${className}`}
      >
        <Heart
          className={`h-4 w-4 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`}
          aria-hidden="true"
        />
        <span>{isSaved ? "Saved in Wishlist" : "Save to Wishlist"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border bg-white/95 shadow-xs backdrop-blur-xs transition-colors disabled:opacity-60 ${
        isSaved
          ? "border-rose-200 text-rose-500"
          : "border-brand-border text-brand-muted hover:text-rose-500"
      } ${className}`}
    >
      <Heart
        className={`h-4 w-4 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`}
        aria-hidden="true"
      />
    </button>
  );
}
