"use client";

import { GoogleGIcon, StarIcon } from "@/components/landing/LandingIcons";
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_URL } from "@/constants/landing";
import { useGoogleReviewsCarousel } from "@/hooks/useGoogleReviewsCarousel";

export function GoogleReviewsCarousel() {
  const { trackRef, active, setPaused, goTo, handleScroll } =
    useGoogleReviewsCarousel();

  return (
    <div className="rvw" id="rvw">
      <div className="rvh">
        <GoogleGIcon />
        <span>Opiniones de clientes en Google</span>
      </div>
      <div
        className="rvt"
        ref={trackRef}
        tabIndex={0}
        aria-label="Opiniones de clientes"
        onScroll={handleScroll}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {GOOGLE_REVIEWS.map((rev) => (
          <figure key={rev.name} className="rv">
            <div className="rs5" aria-label="5 estrellas">
              <StarIcon />
              <StarIcon />
              <StarIcon />
              <StarIcon />
              <StarIcon />
            </div>
            <blockquote>{rev.quote}</blockquote>
            <figcaption>
              {rev.avatar ? (
                <img
                  className="av"
                  src={rev.avatar}
                  alt={rev.name}
                  width={54}
                  height={54}
                  loading="lazy"
                />
              ) : (
                <span className="av" style={{ background: rev.bg }}>
                  {rev.initial}
                </span>
              )}
              <span>
                <b>{rev.name}</b>
                <small>Opinión en Google</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="rvf">
        <div className="dots rvd" style={{ justifyContent: "flex-start" }}>
          {GOOGLE_REVIEWS.map((rev, idx) => (
            <button
              key={rev.name}
              type="button"
              aria-label={`Ver opinión ${idx + 1}`}
              className={idx === active ? "on" : undefined}
              onClick={() => goTo(idx)}
            />
          ))}
        </div>
        <a
          className="rvl"
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver todas las opiniones en Google →
        </a>
      </div>
    </div>
  );
}
