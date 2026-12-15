import { buildWaTopicUrl } from "@/constants/landing";
import { PLANES_SUBPAGE_ITEMS } from "@/constants/landing-pages";

export function PlansGridSection() {
  return (
    <section className="x-sec">
      <div className="w">
        <div className="x-gr">
          {PLANES_SUBPAGE_ITEMS.map((plan) => (
            <div
              key={plan.id}
              className="x-card"
              style={plan.highlighted ? { borderColor: "#B8FF1F" } : undefined}
            >
              <h3>{plan.title}</h3>
              {plan.badge && <span className="k">{plan.badge}</span>}
              <ul className="x-list" style={{ margin: "14px 0" }}>
                {plan.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
              <div className="x-pr">
                {plan.pricePrefix} <b>{plan.priceAmount}</b>{" "}
                {plan.priceSuffix ?? ""}
              </div>
              <a
                className={plan.highlighted ? "btn bl" : "btn bg"}
                href={buildWaTopicUrl(plan.whatsappTopic)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ width: "100%" }}
              >
                {plan.ctaLabel}
              </a>
            </div>
          ))}
        </div>
        <p className="x-note2" style={{ marginTop: 16 }}>
          Valores &quot;desde&quot;, en pesos argentinos. La inversión en
          publicidad (lo que se paga a Meta o Google) no está incluida.
        </p>
      </div>
    </section>
  );
}
