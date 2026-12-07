"use client";

import { RefObject, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import { ResponsivePicture } from "@/components/ResponsivePicture";
import type { OptimizedImage } from "@/data/images";
import { useGalleryStore } from "@/stores/useGalleryStore";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

type Props = { images: OptimizedImage[]; title: string };
type El = RefObject<HTMLDivElement | null>;

const TRACK = "flex h-[100dvh] items-center px-10 compact:px-[7vw]";
const TALL = "h-[calc(100dvh+var(--travel,0px))]";
const STICKY = "sticky top-0 h-[100dvh] overflow-hidden";

export function CorridorWall({ images, title }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useLayoutEffect(() => panWall(wrap, track, !!reduce), [reduce, images.length]);
  return (
    <section
      ref={wrap}
      className={`relative bg-paper ${reduce ? "" : TALL}`}
      onClick={openPrint}
    >
      <div className={reduce ? "" : STICKY}>
        <div ref={track} className={`${TRACK} ${reduce ? "overflow-x-auto" : "w-max min-w-full"}`}>
          {images.map((image, i) => (
            <WallFrame key={image.key} image={image} title={title} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function openPrint(e: React.MouseEvent) {
  const el = (e.target as HTMLElement).closest("[data-print]");
  if (!el) return;
  const index = Number(el.getAttribute("data-print"));
  if (Number.isNaN(index)) return;
  useGalleryStore.setState({ currentIndex: index, mode: "full" });
}

function panWall(wrap: El, track: El, reduce: boolean) {
  if (reduce || !wrap.current || !track.current) return;
  const sync = () => syncTravel(wrap, track);
  sync();
  ScrollTrigger.addEventListener("refreshInit", sync);
  const ctx = gsap.context(() => tweenTrack(wrap, track), wrap);
  return () => {
    ScrollTrigger.removeEventListener("refreshInit", sync);
    ctx.revert();
    wrap.current?.style.removeProperty("--travel");
  };
}

function travel(track: El) {
  return Math.max(0, track.current!.scrollWidth - window.innerWidth);
}

function syncTravel(wrap: El, track: El) {
  if (!wrap.current || !track.current) return;
  wrap.current.style.setProperty("--travel", `${travel(track)}px`);
}

function tweenTrack(wrap: El, track: El) {
  gsap.to(track.current, {
    x: () => -travel(track),
    ease: "none",
    scrollTrigger: wallTrigger(wrap.current),
  });
}

function wallTrigger(trigger: HTMLDivElement | null) {
  return {
    trigger,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    invalidateOnRefresh: true,
  };
}

function WallFrame(p: { image: OptimizedImage; title: string; index: number }) {
  return (
    <button
      type="button"
      data-print={p.index}
      className="relative mx-6 flex h-[62vh] w-[min(70vw,720px)] shrink-0 items-center justify-center compact:mx-4 compact:h-[70dvh] compact:w-[86vw]"
    >
      <ResponsivePicture
        image={{ ...p.image, alt: `${p.title} ${p.index + 1}` }}
        sizes="(max-width: 1060px) 86vw, 70vw"
        className="max-h-[62vh] max-w-full object-contain compact:max-h-[70dvh]"
        loading="lazy"
        decoding="async"
      />
    </button>
  );
}
