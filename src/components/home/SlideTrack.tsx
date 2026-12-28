"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useI18n } from "@/hooks/useI18n";

// এক কার্ড থেকে পরের কার্ডের দূরত্ব (ফাঁকসহ)
function cardStep(track: HTMLElement): number {
  const [first, second] = track.children as unknown as HTMLElement[];
  return first && second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
}

// হাতে সরানো যায়: মোবাইলে সোয়াইপ, ডেস্কটপে মাউসে টেনে বা তীর চেপে; interval দিলে নিজে নিজেও সরে
export function SlideTrack({ children, interval }: { children: ReactNode; interval?: number }) {
  const { t, num } = useI18n();
  const count = Children.count(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [current, setCurrent] = useState(1);
  const [progress, setProgress] = useState(0);

  const syncProgress = useCallback(() => {
    const track = trackRef.current;
    if (!track || count < 1) return;
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    const ratio = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0;
    const step = cardStep(track);
    const index = step > 0 ? Math.round(track.scrollLeft / step) : 0;
    setProgress(Math.round(ratio * 100));
    setCurrent(Math.min(count, Math.max(1, index + 1)));
  }, [count]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    syncProgress();
    const ro = new ResizeObserver(syncProgress);
    ro.observe(track);
    track.addEventListener("scroll", syncProgress, { passive: true });
    return () => {
      ro.disconnect();
      track.removeEventListener("scroll", syncProgress);
    };
  }, [syncProgress]);

  const slide = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const atStart = track.scrollLeft <= 4;
    // শেষে পৌঁছালে শুরুতে, শুরু থেকে পেছালে শেষে
    if (direction === 1 && atEnd) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (direction === -1 && atStart) track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    else track.scrollBy({ left: direction * cardStep(track), behavior: "smooth" });
  };

  useEffect(() => {
    if (!interval || count < 2 || paused || dragging || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => slide(1), Math.max(1000, interval * 1000));
    return () => clearInterval(id);
  }, [count, paused, dragging, interval]);

  // টাচে ব্রাউজার নিজেই সরায়; মাউসে টেনে সরানো এখানে, ছাড়লে কাছের কার্ডে থামে
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
    dragged.current = false;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const start = drag.current;
    if (!track || !start) return;
    const dx = e.clientX - start.x;
    if (!start.moved && Math.abs(dx) < 6) return;
    if (!start.moved) {
      start.moved = true;
      setDragging(true);
      track.setPointerCapture(e.pointerId);
    }
    track.scrollLeft = start.left - dx;
  };
  const onPointerUp = () => {
    const track = trackRef.current;
    const start = drag.current;
    drag.current = null;
    if (!track || !start?.moved) return;
    dragged.current = true;
    setDragging(false);
    const step = cardStep(track);
    track.scrollTo({ left: Math.round(track.scrollLeft / step) * step, behavior: "smooth" });
  };

  const arrow = "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface/95 text-ink shadow-lift transition-colors hover:border-brand hover:text-brand-text md:flex";

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div
        ref={trackRef}
        // py-2 -my-2: overflow ট্র্যাক হোভারের উঠানো ২px আর ছায়া কেটে দেয়, তাই ভেতরে ফাঁকা জায়গা
        className={`no-scrollbar -my-2 flex gap-3 overflow-x-auto overscroll-x-contain py-2 ${dragging ? "cursor-grabbing snap-none select-none" : "snap-x snap-mandatory md:cursor-grab"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        // টেনে ছাড়ার পরে কার্ডের লিংকে ক্লিক না হয়
        onClickCapture={(e) => {
          if (dragged.current) e.preventDefault();
          dragged.current = false;
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </div>
      {count > 2 && (
        <>
          <button type="button" onClick={() => slide(-1)} aria-label={t.home.slidePrev} className={`${arrow} -left-3`}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => slide(1)} aria-label={t.home.slideNext} className={`${arrow} -right-3`}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>

          <div className="mt-2.5 flex items-center justify-between gap-3 md:hidden">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {Boolean(interval) && (
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${paused || dragging ? "bg-faint" : "bg-ok motion-safe:animate-pulse"}`}
                />
              )}
              <div aria-hidden="true" className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300"
                  style={{ width: `${Math.max(12, progress)}%` }}
                />
              </div>
              <span className="shrink-0 text-[11px] font-semibold text-dim tabular-nums">
                {num(current)} / {num(count)}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => slide(-1)}
                aria-label={t.home.slidePrev}
                className="flex size-8 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-brand hover:text-brand-text"
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                aria-label={t.home.slideNext}
                className="flex size-8 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-brand hover:text-brand-text"
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
