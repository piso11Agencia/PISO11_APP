import Link from "next/link";
import { CASOS_MORE_CARDS } from "@/constants/landing-pages";

export function CasesMoreSection() {
  return (
    <>
      <section className="x-sec">
        <div className="w">
          <h2>Más casos</h2>
          <div className="x-gr">
            {CASOS_MORE_CARDS.map((card) => (
              <div key={card.title} className="x-card">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="x-sec alt">
        <div className="w">
          <h2>Más trabajos</h2>
          <p className="t">Mirá piezas y marcas con las que trabajamos.</p>
          <div className="x-cta">
            <Link className="btn bg" href="/casos.html">
              Ver galería de trabajos →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
