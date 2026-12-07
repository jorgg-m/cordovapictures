"use client";

import { X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MuseumCounter } from "@/components/MuseumCounter";
import { ResponsivePicture } from "@/components/ResponsivePicture";
import { useLightboxNav } from "@/components/useLightboxNav";
import type { OptimizedImage } from "@/data/images";
import { useGalleryStore } from "@/stores/useGalleryStore";

type Props = { images: OptimizedImage[]; title: string };

export function MuseumGallery({ images, title }: Props) {
  const reduce = useReducedMotion();
  const { currentIndex, next, prev, closeFull } = useGalleryStore();
  const total = images.length;
  const nav = useLightboxNav({
    next: () => next(total),
    prev: () => prev(total),
    close: closeFull,
  });
  return (
    <section
      role="button"
      tabIndex={0}
      aria-label={`${title} gallery. Tap right for next, left for previous. Escape to close.`}
      onClick={nav.onClick}
      onTouchStart={nav.onTouchStart}
      onTouchEnd={nav.onTouchEnd}
      className="fixed inset-0 z-40 touch-pan-y overflow-hidden bg-paper outline-none"
    >
      <CloseButton onClose={closeFull} />
      <Slide image={images[currentIndex]} title={title} index={currentIndex} reduce={!!reduce} />
      <MuseumCounter index={currentIndex} total={total} />
    </section>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="absolute left-8 top-20 z-10 cursor-pointer text-ink/80 hover:text-ink"
    >
      <X size={22} weight="light" />
    </button>
  );
}

function Slide(p: {
  image: OptimizedImage;
  title: string;
  index: number;
  reduce: boolean;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={p.image.key}
        initial={p.reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={p.reduce ? undefined : { opacity: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 flex items-center justify-center px-4 pb-16 pt-20 compact:px-6 compact:pb-20 compact:pt-24 md:px-12 compact:md:px-6"
      >
        <ResponsivePicture
          image={{ ...p.image, alt: `${p.title} ${p.index + 1}` }}
          sizes="100vw"
          mode="lightbox"
          className="max-h-[78dvh] max-w-5xl object-contain compact:max-h-[calc(100dvh-11rem)] compact:max-w-full"
        />
      </motion.div>
    </AnimatePresence>
  );
}
