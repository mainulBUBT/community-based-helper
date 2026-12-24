"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollableTabsProps {
  label?: string;
  role?: "tablist";
  trackClassName?: string;
  children: ReactNode;
}

export function ScrollableTabs({
  label,
  role,
  trackClassName = "gap-1.5 py-0.5",
  children,
}: ScrollableTabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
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

  const onClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (role !== "tablist") return;
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
    const el = ref.current;
    if (!target || !el) return;
    const center = target.offsetLeft + target.offsetWidth / 2 - el.clientWidth / 2;
    el.scrollTo({ left: Math.max(0, center), behavior: "smooth" });
  };

  const mask =
    canLeft && canRight
      ? "linear-gradient(to right, transparent, black 36px, black calc(100% - 36px), transparent)"
      : canLeft
        ? "linear-gradient(to right, transparent, black 36px, black 100%)"
        : canRight
          ? "linear-gradient(to right, black 0%, black calc(100% - 36px), transparent)"
          : undefined;

  return (
    <div
      ref={ref}
      role={role}
      aria-label={role ? label : undefined}
      onClickCapture={onClickCapture}
      style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
      className={`no-scrollbar flex min-w-0 flex-nowrap items-center overflow-x-auto scroll-smooth ${trackClassName}`}
    >
      {children}
    </div>
  );
}
