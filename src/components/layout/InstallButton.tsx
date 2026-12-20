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
      className="flex h-10 items-center gap-2 rounded-lg bg-gold px-3 text-sm font-bold text-gold-ink"
    >
      <Download size={17} aria-hidden="true" />
      <span className="hidden sm:inline md:hidden 2xl:inline">{t.common.install}</span>
    </button>
  );
}
