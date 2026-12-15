import {
  BOT_CHAT_PREVIEW,
  BOT_FEATURES,
  BOT_FLOW_STEPS,
  BOT_TECH_CHIPS,
} from "@/constants/landing";

export function WhatsAppBotSection() {
  return (
    <section className="bots" id="bots">
      <div className="w">
        <div className="bg2">
          <div>
            <div className="eyebrow">Bots de WhatsApp con IA</div>
            <h2>
              Un asistente que atiende a tus clientes{" "}
              <span className="lime">las 24 horas.</span>
            </h2>
            <p className="lead">
              Creamos el asistente de WhatsApp de tu negocio: responde al
              instante, entiende qué necesita cada persona, toma sus datos y
              agenda reuniones, aunque tu equipo esté ocupado o fuera de horario.
              Lo construimos a medida con n8n, la API oficial de WhatsApp e
              inteligencia artificial.
            </p>
            <ul className="bl2">
              {BOT_FEATURES.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <div className="bacts">
              <a className="btn bl" href="#contacto">
                Quiero un bot para mi negocio
              </a>
              <a
                className="btn bko"
                href="#bots-como"
                style={{
                  borderColor: "rgba(255,255,255,.6)",
                  color: "#fff",
                }}
              >
                Ver cómo funciona
              </a>
            </div>
            <div className="stack">
              <small>Tecnología y partners</small>
              <div className="chips2">
                {BOT_TECH_CHIPS.map((chip) => (
                  <span key={chip}>{chip}</span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="phone">
              <div className="scr">
                <div className="ph2">
                  <div className="av">P11</div>
                  <div>
                    <b>Asistente de tu negocio</b>
                    <span>en línea</span>
                  </div>
                </div>
                <div className="chat">
                  {BOT_CHAT_PREVIEW.map((msg) => (
                    <div key={msg.id} className={`m ${msg.variant}`}>
                      {msg.text}
                    </div>
                  ))}
                </div>
              </div>
              <p className="ex">
                Ejemplo ilustrativo de cómo conversa el asistente.
              </p>
            </div>
          </div>
        </div>

        <div className="bflow" id="bots-como">
          {BOT_FLOW_STEPS.map((step) => (
            <div key={step.number}>
              <span className="n">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
