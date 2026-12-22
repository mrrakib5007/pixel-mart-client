"use client";

import React, { useState } from "react";
import { AlertCircle, Loader2, Sparkles, X } from "lucide-react";
import ProductCard, {
  type ProductCardItem,
} from "@/components/Cards/ProductCard";
import { apiUrl } from "@/lib/api";

interface RecommendedEntry {
  product: ProductCardItem;
  reason: string;
}

const QUICK_PROMPTS = [
  "AI tools for coding & writing",
  "Video editor without watermark",
  "VPN & security under $40",
  "Marketing automation software",
];

export default function AiRecommender() {
  const [query, setQuery] = useState("");
  const [summary, setSummary] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendedEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const runRecommendation = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (trimmed.length < 3) {
      setErrorMsg("Please enter at least 3 characters to ask PixelMart AI.");
      return;
    }

    setQuery(trimmed);
    setIsLoading(true);
    setErrorMsg(null);
    setHasSearched(true);

    try {
      const res = await fetch(apiUrl("/api/ai/recommend"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const json = await res.json();
      if (!res.ok || !json.data) {
        throw new Error(
          json.message || "Unable to get AI recommendations right now."
        );
      }
      setSummary(json.data.summary || null);
      setRecommendations(
        Array.isArray(json.data.recommendations) ? json.data.recommendations : []
      );
    } catch (err) {
      setErrorMsg(
        (err as Error).message || "AI service failed. Please try again."
      );
      setSummary(null);
      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runRecommendation(query);
  };

  const handleClear = () => {
    setQuery("");
    setSummary(null);
    setRecommendations([]);
    setErrorMsg(null);
    setHasSearched(false);
  };

  return (
    <section
      aria-labelledby="ai-recommender-heading"
      className="rounded-2xl border border-brand-primary/25 bg-brand-surface p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-brand-primary">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <h2
              id="ai-recommender-heading"
              className="font-jakarta text-base font-extrabold text-brand-ink sm:text-lg"
            >
              Ask PixelMart AI
            </h2>
          </div>
          <p className="text-xs text-brand-muted sm:text-sm">
            Describe what you need and get tailored product picks from our live
            marketplace catalog.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-xl"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., Video editor for YouTube or AI coding tool..."
              aria-label="Describe what digital product you are looking for"
              className="min-h-11 w-full rounded-xl border border-brand-border bg-brand-bg/50 py-2.5 pr-9 pl-4 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
            />
            {query && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear AI prompt"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-brand-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Thinking...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Recommend</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Quick Prompt Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-brand-muted">
          Try:
        </span>
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isLoading}
            onClick={() => runRecommendation(chip)}
            className="rounded-full border border-brand-border bg-brand-bg px-3 py-1 text-xs font-medium text-brand-ink transition hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-brand-border bg-brand-bg/70"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && errorMsg && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {errorMsg}
          </span>
          <button
            type="button"
            onClick={() => runRecommendation(query)}
            className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Results */}
      {!isLoading && !errorMsg && hasSearched && (
        <div className="mt-5 space-y-4 border-t border-brand-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-brand-ink">
              {summary || "AI Recommendations"}
            </p>
            <button
              type="button"
              onClick={handleClear}
              className="text-xs font-semibold text-brand-muted hover:text-brand-ink"
            >
              Clear results
            </button>
          </div>

          {recommendations.length === 0 ? (
            <p className="rounded-xl border border-dashed border-brand-border p-5 text-center text-xs text-brand-muted">
              No close matches found for that prompt. Try one of the quick
              suggestions above.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendations.map((item, idx) => (
                <div
                  key={item.product._id || item.product.slug || idx}
                  className="flex flex-col gap-2"
                >
                  <div className="rounded-xl border border-brand-primary/20 bg-brand-primary-soft/70 px-3 py-2 text-[11px] leading-snug text-brand-ink">
                    <span className="font-bold text-brand-primary">AI Pick: </span>
                    {item.reason}
                  </div>
                  <div className="flex-1">
                    <ProductCard product={item.product} index={idx} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
