"use client";

import { Bell, BellOff, BellRing } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/hooks/useI18n";
import { usePriceAlerts } from "@/hooks/usePriceAlerts";
import { showToast } from "@/lib/toast";
import { AlertError, disableAlerts, enableAlerts } from "@/services/price-alerts";

export function PriceAlertToggle({ slugs, compact = false }: { slugs: string[]; compact?: boolean }) {
  const { t, lang } = useI18n();
  const state = usePriceAlerts();
  const [busy, setBusy] = useState(false);
  if (state === "unsupported" || (compact && state !== "off")) return null;

  const failure = { server: t.alerts.unavailable, worker: t.alerts.reload, failed: t.alerts.failed };
  const run = (action: () => Promise<void>) => {
    setBusy(true);
    action()
      .catch((error) => showToast(failure[error instanceof AlertError ? error.reason : "failed"]))
      .finally(() => setBusy(false));
  };
  const on = state === "on";
  const Icon = on ? BellRing : state === "blocked" ? BellOff : Bell;
  const text = { on: t.alerts.on, off: t.alerts.off, blocked: t.alerts.blocked, install: t.alerts.install }[state];

  return (
    <div
      className={`flex flex-wrap items-center gap-3 rounded-lg border border-line-soft bg-surface shadow-soft ${
        compact ? "px-3 py-2" : "p-3.5 sm:p-4"
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-md ${
          compact ? "size-7" : "size-9"
        } ${on ? "bg-brand-soft text-brand-text" : "bg-surface-2 text-dim"}`}
      >
        <Icon size={compact ? 16 : 18} aria-hidden="true" />
      </span>
      <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink sm:text-sm">{text}</p>
      {(state === "off" || on) && (
        <button
          type="button"
          disabled={busy}
          onClick={() => run(on ? disableAlerts : () => enableAlerts(slugs, lang))}
          className={`h-9 shrink-0 rounded-md px-4 text-sm font-semibold transition-colors disabled:opacity-60 ${
            compact ? "" : "w-full min-[440px]:w-auto"
          } ${
            on
              ? "border border-line bg-surface text-ink hover:border-brand hover:text-brand-text"
              : "bg-brand text-brand-ink hover:bg-brand-hover"
          }`}
        >
          {on ? t.alerts.turnOff : t.alerts.turnOn}
        </button>
      )}
    </div>
  );
}
