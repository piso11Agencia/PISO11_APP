"use client";

import { useEffect, useRef, useState } from "react";
import { CASES, FEATURED_CASES } from "@/constants/landing";

export function useCasesShowcase() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [openCaseIndex, setOpenCaseIndex] = useState<number | null>(null);

  const stepWidth = () => {
    const card = sliderRef.current?.querySelector(".kc");
    return card ? card.getBoundingClientRect().width + 24 : 320;
  };

  const handleScroll = () => {
    const sl = sliderRef.current;
    if (!sl) return;
    const idx = Math.round(sl.scrollLeft / stepWidth());
    setActiveIndex(Math.min(idx, FEATURED_CASES.length - 1));
    setCanPrev(sl.scrollLeft > 8);
    setCanNext(sl.scrollLeft + sl.clientWidth < sl.scrollWidth - 8);
  };

  const slideBy = (dir: -1 | 1) => {
    sliderRef.current?.scrollBy({
      left: dir * stepWidth(),
      behavior: "smooth",
    });
  };

  const slideToIndex = (index: number) => {
    sliderRef.current?.scrollTo({
      left: index * stepWidth(),
      behavior: "smooth",
    });
  };

  const openCaseById = (id: string) => {
    const idx = CASES.findIndex((c) => c.id === id);
    if (idx !== -1) {
      setOpenCaseIndex(idx);
    }
  };

  const closeCase = () => setOpenCaseIndex(null);

  const showPrevCase = () => {
    setOpenCaseIndex((prev) =>
      prev === null ? null : (prev - 1 + CASES.length) % CASES.length
    );
  };

  const showNextCase = () => {
    setOpenCaseIndex((prev) =>
      prev === null ? null : (prev + 1) % CASES.length
    );
  };

  useEffect(() => {
    document.body.style.overflow = openCaseIndex !== null ? "hidden" : "";
    if (openCaseIndex !== null && modalRef.current) {
      modalRef.current.scrollTop = 0;
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [openCaseIndex]);

  useEffect(() => {
    if (openCaseIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenCaseIndex(null);
      } else if (e.key === "ArrowRight") {
        setOpenCaseIndex((prev) =>
          prev === null ? null : (prev + 1) % CASES.length
        );
      } else if (e.key === "ArrowLeft") {
        setOpenCaseIndex((prev) =>
          prev === null ? null : (prev - 1 + CASES.length) % CASES.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openCaseIndex]);

  const currentCase = openCaseIndex !== null ? CASES[openCaseIndex] : null;
  const prevCase =
    openCaseIndex !== null
      ? CASES[(openCaseIndex - 1 + CASES.length) % CASES.length]
      : null;
  const nextCase =
    openCaseIndex !== null ? CASES[(openCaseIndex + 1) % CASES.length] : null;

  return {
    sliderRef,
    modalRef,
    activeIndex,
    canPrev,
    canNext,
    openCaseIndex,
    currentCase,
    prevCase,
    nextCase,
    handleScroll,
    slideBy,
    slideToIndex,
    openCaseById,
    closeCase,
    showPrevCase,
    showNextCase,
  };
}
