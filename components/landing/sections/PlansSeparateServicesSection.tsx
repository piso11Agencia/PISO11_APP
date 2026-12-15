import Link from "next/link";
import { PLANES_SEPARATE_SERVICES } from "@/constants/landing-pages";

export function PlansSeparateServicesSection() {
  return (
    <section className="x-sec alt">
      <div className="w">
        <h2>Servicios por separado</h2>
        <p className="sub">
          ¿Necesitás algo puntual? Cada servicio se puede contratar solo.
          Consultá el valor según el alcance.
        </p>
        <div className="x-gr">
          {PLANES_SEPARATE_SERVICES.map((service) => (
            <Link key={service.href} className="x-card" href={service.href}>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <span className="m">{service.ctaLabel}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
