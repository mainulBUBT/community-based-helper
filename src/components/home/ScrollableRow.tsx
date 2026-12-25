"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollableRow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [progress, setProgress] = useState(0);

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft < max - 4);
    setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if (el.scrollWidth <= el.clientWidth) return;
      el.scrollLeft += event.deltaY;
      event.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
      el.removeEventListener("wheel", onWheel);
    };
  }, [sync]);

  const scrollable = canLeft || canRight;
  const mask =
    canLeft && canRight
      ? "linear-gradient(to right, transparent, black 36px, black calc(100% - 36px), transparent)"
      : canLeft
        ? "linear-gradient(to right, transparent, black 36px, black 100%)"
        : canRight
          ? "linear-gradient(to right, black 0%, black calc(100% - 36px), transparent)"
          : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div
        ref={ref}
        style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
        className={`no-scrollbar flex flex-nowrap overflow-x-auto scroll-smooth ${className}`}
      >
        {children}
      </div>
      {scrollable && (
        <div aria-hidden="true" className="mx-auto h-1 w-16 overflow-hidden rounded-full bg-line md:hidden">
          <div
            className="h-full w-6 rounded-full bg-brand transition-transform duration-150"
            style={{ transform: `translateX(${Math.round(progress * 40)}px)` }}
          />
        </div>
      )}
    </div>
  );
}
