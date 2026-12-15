import Link from "next/link";
import { SERVICIOS_GROUPS } from "@/constants/landing-pages";

export function ServicesCatalogSection() {
  return (
    <>
      {SERVICIOS_GROUPS.map((group) => (
        <section
          key={group.id}
          className={group.alt ? "x-sec alt" : "x-sec"}
        >
          <div className="w">
            <h2>{group.title}</h2>
            <p className="sub">{group.subtitle}</p>
            <div className="x-gr">
              {group.cards.map((card) => (
                <Link key={card.href} className="x-card" href={card.href}>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <span className="m">{card.ctaLabel}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
