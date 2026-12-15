import Link from "next/link";
import { PAIN_POINT_CARDS } from "@/constants/landing";

export function PainPointsSection() {
  return (
    <section className="frn">
      <div className="w">
        <h2>¿Qué te está frenando hoy?</h2>
        <p className="sub">
          Contanos dónde estás y te decimos por dónde empezar. Cada camino lleva
          a una solución concreta.
        </p>
        <div className="gr">
          {PAIN_POINT_CARDS.map((card) => (
            <Link key={card.href} className="c" href={card.href}>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <span>{card.ctaLabel}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
