import { NOSOTROS_WORK_METHOD } from "@/constants/landing-pages";

export function AboutWorkMethodSection() {
  return (
    <section className="x-sec alt">
      <div className="w">
        <h2>Cómo trabajamos</h2>
        <div className="x-steps">
          {NOSOTROS_WORK_METHOD.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
