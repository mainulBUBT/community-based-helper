"use client";

import { Download } from "lucide-react";
import { useI18n } from "@/hooks/useI18n";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

export function InstallButton() {
  const { t } = useI18n();
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;
  return (
    <button
      type="button"
      onClick={install}
      aria-label={t.common.install}
      className="flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-brand px-3 text-[13px] font-bold text-brand-ink transition-colors hover:bg-brand-hover"
    >
      <Download size={17} aria-hidden="true" />
      <span className="hidden sm:inline md:hidden 2xl:inline">{t.common.install}</span>
    </button>
  );
}
