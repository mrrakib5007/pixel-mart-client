import { Loader2 } from "lucide-react";

// Global route transition loading indicator
export default function Loading() {
  return (
    <div
      className="min-h-[65vh] flex items-center justify-center bg-brand-bg px-4"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="w-12 h-12 rounded-2xl bg-brand-primary-soft text-brand-primary flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-sm font-medium text-brand-muted">
          Loading PixelMart...
        </p>
      </div>
    </div>
  );
}
