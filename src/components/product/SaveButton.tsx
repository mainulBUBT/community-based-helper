"use client";

import { Bookmark } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { toggleSaved, useSavedState } from "@/hooks/useSaved";

export function SaveButton({ slug, compact = false, className = "" }: { slug: string; compact?: boolean; className?: string }) {
  const { t, lang } = useI18n();
  const saved = useSavedState(slug);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t.product.unsave : t.product.save}
      onClick={() => toggleSaved(slug, t.product, lang)}
      className={`relative z-10 flex shrink-0 items-center justify-center border transition-colors ${compact ? "size-8 rounded-md bg-surface/95 shadow-sm" : "size-11 rounded-lg bg-surface"} ${
        saved ? "border-brand text-brand-text" : "border-line text-dim hover:border-brand/50 hover:text-brand-text"
      } ${className}`}
    >
      <Bookmark size={compact ? 16 : 20} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
