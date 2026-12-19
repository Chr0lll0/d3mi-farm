"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import type { HeroSlide } from "@/lib/hero-slides";

interface HeroSliderProps {
  slides: HeroSlide[];
  intervalMs?: number;
}

function padTwo(num: number): string {
  return String(num).padStart(2, "0");
}

export function HeroSlider({ slides, intervalMs = 5000 }: HeroSliderProps) {
  const total = slides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  const safeIndex = total > 0 ? activeIndex % total : 0;

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [total, isPaused, intervalMs]);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    setIsPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  }

  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const currentX = e.touches[0]?.clientX ?? touchStartX.current;
    touchDeltaX.current = currentX - touchStartX.current;
  }

  function handleTouchEnd() {
    if (touchStartX.current !== null) {
      const threshold = 40;
      if (touchDeltaX.current <= -threshold) {
        goNext();
      } else if (touchDeltaX.current >= threshold) {
        goPrev();
      }
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
    setIsPaused(false);
  }

  function handleImageError(src: string) {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }

  if (total === 0) {
    return (
      <div className="w-full border-2 border-[#F2DFBA] bg-[#0B2242]">
        <div className="aspect-[4/3] w-full flex items-center justify-center p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F2DFBA]">
            Belum ada slide foto di lib/hero-slides.ts
          </p>
        </div>
      </div>
    );
  }

  const currentSlide = slides[safeIndex];

  return (
    <div
      className="w-full border-2 border-[#F2DFBA] bg-[#FAF6EE] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="Galeri Foto Kandang D3MI FARM"
    >
      {/* 4:3 Viewport */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B2242]">
        <div
          className="flex h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map((slide) => {
            const isMissing = Boolean(failedSrcs[slide.src]);
            return (
              <div
                key={slide.src}
                className="relative h-full w-full shrink-0 bg-[#0B2242]"
              >
                {isMissing ? (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center text-[#F2DFBA]">
                    <ImageOff className="h-8 w-8 mb-3 text-[#F2DFBA]/80" />
                    <div className="text-xs font-extrabold uppercase tracking-wider">
                      File Gambar Belum Tersedia
                    </div>
                    <code className="font-mono-code mt-2 bg-[#FAF6EE]/10 border border-[#F2DFBA]/40 px-2.5 py-1 text-xs text-[#FAF6EE]">
                      public{slide.src}
                    </code>
                  </div>
                ) : (
                  <img
                    src={slide.src}
                    alt={slide.alt ?? slide.caption}
                    draggable={false}
                    onError={() => handleImageError(slide.src)}
                    className="h-full w-full object-cover block"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Integrated Solid Parchment Control Strip */}
      <div className="border-t-2 border-[#0B2242] bg-[#FAF6EE] text-[#0B2242] px-3.5 py-2.5 flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-xs sm:text-sm font-bold text-[#0B2242]">
          {currentSlide.caption}
        </p>

        <div className="shrink-0 flex items-center gap-2.5">
          <span className="font-mono-code text-xs font-extrabold tracking-wider text-[#0B2242]">
            {padTwo(safeIndex + 1)} / {padTwo(total)}
          </span>

          <div className="inline-flex items-center">
            <button
              type="button"
              onClick={goPrev}
              disabled={total <= 1}
              aria-label="Slide sebelumnya"
              className="h-8 w-8 inline-flex items-center justify-center border border-[#0B2242] bg-[#FAF6EE] text-[#0B2242] hover:bg-[#0B2242] hover:text-[#F2DFBA] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={total <= 1}
              aria-label="Slide berikutnya"
              className="h-8 w-8 -ml-px inline-flex items-center justify-center border border-[#0B2242] bg-[#FAF6EE] text-[#0B2242] hover:bg-[#0B2242] hover:text-[#F2DFBA] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
