"use client";

import { MouseEvent, TouchEvent, useEffect, useRef } from "react";

const MOBILE_QUERY = "(max-width: 1060px)";
const SWIPE_PX = 50;

type Handlers = { next: () => void; prev: () => void; close: () => void };

function isMobile() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

export function useLightboxNav({ next, prev, close }: Handlers) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => bindKeys({ next, prev, close }), [next, prev, close]);

  function onTouchStart(e: TouchEvent) {
    const t = e.touches[0];
    start.current = { x: t.clientX, y: t.clientY };
    swiped.current = false;
  }

  function onTouchEnd(e: TouchEvent) {
    const s = start.current;
    if (!s || !isMobile()) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(t.clientY - s.y)) return;
    swiped.current = true;
    if (dx < 0) next();
    else prev();
  }

  function onClick(e: MouseEvent) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (isMobile() && e.clientX < window.innerWidth / 2) prev();
    else next();
  }

  return { onTouchStart, onTouchEnd, onClick };
}

function bindKeys({ next, prev, close }: Handlers) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}
