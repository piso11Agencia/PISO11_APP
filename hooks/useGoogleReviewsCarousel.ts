"use client";

import { useEffect, useRef, useState } from "react";
import { GOOGLE_REVIEWS } from "@/constants/landing";

export function useGoogleReviewsCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (index + GOOGLE_REVIEWS.length) % GOOGLE_REVIEWS.length;
    const first = track.children[0] as HTMLElement | undefined;
    const target = track.children[next] as HTMLElement | undefined;
    if (first && target) {
      track.scrollTo({
        left: target.offsetLeft - first.offsetLeft,
        behavior: "smooth",
      });
    }
    setActive(next);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      if (!paused && document.visibilityState === "visible") {
        goTo(active + 1);
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, [active, paused]);

  const handleScroll = () => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    if (!track || !first) return;
    const idx = Math.round(track.scrollLeft / (first.offsetWidth + 16));
    setActive(Math.max(0, Math.min(GOOGLE_REVIEWS.length - 1, idx)));
  };

  return {
    trackRef,
    active,
    setPaused,
    goTo,
    handleScroll,
  };
}
