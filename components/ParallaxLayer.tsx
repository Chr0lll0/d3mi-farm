"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ParallaxLayerProps {
  children: ReactNode;
  /**
   * "hero": offset scales smoothly from 0px at scrollY=0 so initial fold stays pixel-aligned.
   * "viewport": subtle vertical depth relative to viewport center as the user scrolls past.
   */
  mode?: "hero" | "viewport";
  /** Scroll multiplier (e.g. -0.08 to 0.12 for hero, -0.15 to 0.15 for viewport). */
  speed?: number;
  /** Maximum pixel displacement in either direction to prevent overlap or clipping. */
  maxOffset?: number;
  /** Multiplier applied on mobile (<768px) to keep touch scrolling extra steady. */
  mobileFactor?: number;
  className?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function ParallaxLayer({
  children,
  mode = "viewport",
  speed = 0.08,
  maxOffset = 20,
  mobileFactor = 0.45,
  className = "",
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let scheduled = false;

    const resetTransform = () => {
      el.style.transform = "";
      el.style.willChange = "";
    };

    const update = () => {
      scheduled = false;
      if (mediaQuery.matches) {
        resetTransform();
        return;
      }

      const isMobile = window.innerWidth < 768;
      const effectiveFactor = isMobile ? mobileFactor : 1;
      const limit = maxOffset * effectiveFactor;

      let offset = 0;

      if (mode === "hero") {
        const scrollY = Math.max(0, window.scrollY);
        offset = clamp(scrollY * speed * effectiveFactor, -limit, limit);
      } else {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        // Skip off-screen elements far outside viewport
        if (rect.bottom < -120 || rect.top > vh + 120) return;

        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const normalized = clamp(centerOffset / vh, -1, 1);
        offset = clamp(normalized * speed * 120 * effectiveFactor, -limit, limit);
      }

      el.style.willChange = "transform";
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const requestUpdate = () => {
      if (scheduled) return;
      scheduled = true;
      rafId = window.requestAnimationFrame(update);
    };

    const handleMotionPreferenceChange = () => {
      if (mediaQuery.matches) {
        if (rafId) window.cancelAnimationFrame(rafId);
        scheduled = false;
        resetTransform();
      } else {
        requestUpdate();
      }
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    mediaQuery.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      mediaQuery.removeEventListener("change", handleMotionPreferenceChange);
      resetTransform();
    };
  }, [mode, speed, maxOffset, mobileFactor]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
