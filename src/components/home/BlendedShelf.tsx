import type { ReactNode } from "react";

export type BlendedTone = "pine" | "clay" | "night" | "gold";

const SECTION_BG: Record<BlendedTone, string> = {
  pine: "linear-gradient(180deg, var(--color-fest-pine) 0px, var(--color-fest-pine) 96px, var(--color-fest-pine-mid) 148px, var(--color-surface) 224px, var(--color-surface) 100%)",
  clay: "linear-gradient(180deg, var(--color-fest-clay) 0px, var(--color-fest-clay) 84px, var(--color-fest-clay-mid) 132px, var(--color-surface) 208px, var(--color-surface) 100%)",
  night: "linear-gradient(180deg, var(--color-fest-night) 0px, var(--color-fest-night) 84px, var(--color-fest-night-mid) 132px, var(--color-surface) 208px, var(--color-surface) 100%)",
  gold: "linear-gradient(180deg, var(--color-fest-gold) 0px, var(--color-fest-gold) 84px, var(--color-fest-gold-mid) 132px, var(--color-surface) 208px, var(--color-surface) 100%)",
};

export function BlendedShelf({
  tone,
  header,
  subheader,
  children,
}: {
  tone: BlendedTone;
  fadeSize?: "sm" | "md" | "lg";
  header: ReactNode;
  subheader?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className="relative isolate overflow-hidden rounded-lg border border-line bg-surface shadow-soft"
      style={{ backgroundImage: SECTION_BG[tone] }}
    >
      <div className="flex flex-col">
        <div className="px-4 py-4 text-white sm:px-5 sm:py-5 md:px-6 md:py-6">
          {header}
        </div>
        {subheader}
        <div className="px-3 pt-1 pb-3 sm:px-4 sm:pt-1.5 sm:pb-4 md:px-5 md:pt-2 md:pb-5">
          {children}
        </div>
      </div>
    </section>
  );
}
