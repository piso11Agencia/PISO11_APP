import { WhatsAppIcon } from "@/components/landing/LandingIcons";
import { PRICING_PLANS, buildWaTopicUrl } from "@/constants/landing";

export function PricingPlansSection() {
  return (
    <section className="pk" id="paquetes">
      <div className="w">
        <div className="eyebrow">Paquetes de servicios</div>
        <h2>
          Planes pensados para cada <span className="lime">objetivo.</span>
        </h2>
        <p style={{ color: "var(--mut)", marginTop: 16, maxWidth: "46ch" }}>
          Flexibles, escalables y adaptados a tu negocio. Te ayudamos a elegir la
          mejor opción.
        </p>

        <div className="pg">
          {PRICING_PLANS.map((plan) => (
            <div key={plan.id} className={`pl${plan.highlighted ? " hi" : ""}`}>
              {plan.badge && <span className="bd">{plan.badge}</span>}
              <h3 style={{ fontSize: "1.6rem" }}>{plan.title}</h3>
              <ul>
                {plan.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              <div className="price">
                {plan.pricePrefix} <b>{plan.priceAmount}</b>
                {plan.priceSuffix ? ` ${plan.priceSuffix}` : ""}
              </div>
              <a
                className={`btn ${plan.highlighted ? "bl" : "bg"}`}
                href={buildWaTopicUrl(plan.whatsappTopic)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon
                  size={20}
                  fill={plan.highlighted ? undefined : "#B8FF1F"}
                />{" "}
                Consultar propuesta
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
