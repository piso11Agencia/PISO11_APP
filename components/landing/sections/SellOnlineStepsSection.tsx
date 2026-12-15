import { VENDER_ONLINE_STEPS } from "@/constants/landing-pages";

export function SellOnlineStepsSection() {
  return (
    <section className="x-sec alt">
      <div className="w">
        <h2>Cómo lo hacemos</h2>
        <div className="x-steps">
          {VENDER_ONLINE_STEPS.map((step) => (
            <div key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
