"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

interface ProductSearchProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
  placeholder?: string;
  buttonLabel?: string;
  showButton?: boolean;
  liveSearch?: boolean;
  compact?: boolean;
  showSuggestions?: boolean;
  className?: string;
}

const POPULAR_SEARCHES = [
  "UI Kits",
  "Next.js Templates",
  "SaaS Dashboard",
  "Illustrations",
  "E-Books",
] as const;

export default function ProductSearch({
  initialQuery = "",
  onSearch,
  placeholder = "Search templates, UI kits, creators, or Figma assets...",
  buttonLabel = "Search",
  showButton = true,
  liveSearch = false,
  compact = false,
  showSuggestions = true,
  className = "",
}: ProductSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const submitSearch = (rawTerm: string) => {
    const trimmed = rawTerm.trim().slice(0, 100);

    if (onSearch) {
      onSearch(trimmed);
      return;
    }

    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  };

  const handleChange = (nextValue: string) => {
    const bounded = nextValue.slice(0, 100);
    setQuery(bounded);

    if (liveSearch && onSearch) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        onSearch(bounded.trim());
      }, 350);
    }
  };

  const handleClear = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setQuery("");
    if (liveSearch && onSearch) {
      onSearch("");
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitSearch(query);
  };

  const handleSuggestionClick = (term: string) => {
    setQuery(term);
    submitSearch(term);
  };

  return (
    <div className={className}>
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search digital products"
        className={`flex w-full flex-col gap-2 border border-brand-border bg-brand-surface shadow-sm transition-shadow focus-within:border-brand-primary focus-within:shadow-md sm:flex-row sm:items-center ${
          compact ? "rounded-xl p-1" : "rounded-2xl p-2"
        }`}
      >
        <div className="relative flex flex-1 items-center">
          <Search
            className={`pointer-events-none ml-3 shrink-0 text-brand-muted ${
              compact ? "h-4 w-4" : "h-5 w-5"
            }`}
            aria-hidden="true"
          />
          <label htmlFor="pixelmart-product-search" className="sr-only">
            Search digital products by name, creator, software, or asset type
          </label>
          <input
            id="pixelmart-product-search"
            type="text"
            enterKeyHint="search"
            maxLength={100}
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            className={`w-full bg-transparent px-2.5 text-sm text-brand-ink placeholder:text-brand-muted/75 focus:outline-none ${
              compact ? "h-9" : "h-11 sm:px-3 sm:text-base"
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="mr-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-brand-bg hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {showButton && (
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            <span>{buttonLabel}</span>
          </button>
        )}
      </form>

      {showSuggestions && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-brand-muted">Popular:</span>
          {POPULAR_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => handleSuggestionClick(term)}
              className="cursor-pointer rounded-full border border-brand-border bg-brand-surface px-3 py-1 text-xs font-medium text-brand-ink transition-colors duration-150 hover:border-brand-primary/40 hover:bg-brand-primary-soft hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
