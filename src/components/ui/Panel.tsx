import type { ReactNode } from "react";

export function Panel({ title, subtitle, id, meta, children }: { title: string; subtitle?: string; id?: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-32 flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-soft">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft bg-surface-2/35 px-4 py-3.5 md:px-5 md:py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-[15.5px] font-bold text-ink md:text-[17px]">{title}</h2>
          {subtitle && <span className="text-[12.5px] text-dim">{subtitle}</span>}
        </div>
        {meta && <div className="shrink-0">{meta}</div>}
      </div>
      {children}
    </section>
  );
}
