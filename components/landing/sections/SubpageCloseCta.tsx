import Link from "next/link";
import { WA_BASE_URL, buildWaTopicUrl } from "@/constants/landing";
import { SUBPAGE_CLOSE_CTA_COPY } from "@/constants/landing-pages";
import type { SubpageCloseCtaProps } from "@/types/landing";

export function SubpageCloseCta({ whatsappTopic }: SubpageCloseCtaProps) {
  const waHref = whatsappTopic ? buildWaTopicUrl(whatsappTopic) : WA_BASE_URL;

  return (
    <section className="x-close">
      <div className="w">
        <h2>{SUBPAGE_CLOSE_CTA_COPY.title}</h2>
        <p>{SUBPAGE_CLOSE_CTA_COPY.description}</p>
        <div className="x-cta">
          <Link className="btn bl" href={SUBPAGE_CLOSE_CTA_COPY.primaryCtaHref}>
            {SUBPAGE_CLOSE_CTA_COPY.primaryCtaLabel}
          </Link>
          <a
            className="btn wab"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            {SUBPAGE_CLOSE_CTA_COPY.secondaryCtaLabel}
          </a>
        </div>
        <small>{SUBPAGE_CLOSE_CTA_COPY.footnote}</small>
      </div>
    </section>
  );
}
