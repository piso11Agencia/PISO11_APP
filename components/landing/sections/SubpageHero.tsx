import Link from "next/link";
import { WA_BASE_URL, buildWaTopicUrl } from "@/constants/landing";
import type { SubpageHeroProps } from "@/types/landing";

export function SubpageHero({
  crumbLabel,
  titlePrefix,
  titleHighlight,
  titleSuffix,
  lead,
  showCtas = false,
  whatsappTopic,
}: SubpageHeroProps) {
  const waHref = whatsappTopic ? buildWaTopicUrl(whatsappTopic) : WA_BASE_URL;

  return (
    <section className="x-hero">
      <div className="w">
        <div className="x-crumb">
          <Link href="/">Inicio</Link> · <b>{crumbLabel}</b>
        </div>
        <h1>
          {titlePrefix}
          <span className="lime">{titleHighlight}</span>
          {titleSuffix}
        </h1>
        <p className="lead">{lead}</p>
        {showCtas && (
          <div className="x-cta">
            <Link className="btn bl" href="/auditoria-gratis/">
              Pedir auditoría gratis →
            </Link>
            <a
              className="btn wab"
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Escribinos por WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
