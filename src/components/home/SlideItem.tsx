import type { ReactNode } from "react";

export function SlideItem({ children }: { children: ReactNode }) {
  return <div className="w-[calc(50%-6px)] shrink-0 snap-start sm:w-[calc(33.333%-8px)] lg:w-[calc(20%-9.6px)] xl:w-[calc(16.667%-10px)]">{children}</div>;
}
