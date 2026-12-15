"use client";

import { WhatsAppIcon } from "@/components/landing/LandingIcons";
import { LEAD_SERVICE_OPTIONS, WA_BASE_URL } from "@/constants/landing";
import { useLeadContactForm } from "@/hooks/useLeadContactForm";

export function LeadContactForm() {
  const {
    nombre,
    empresa,
    tel,
    servicio,
    honeypot,
    errors,
    submitting,
    sentState,
    whatsappResultUrl,
    updateNombre,
    setEmpresa,
    updateTel,
    updateServicio,
    setHoneypot,
    handleSubmit,
  } = useLeadContactForm();

  if (sentState !== "idle") {
    return (
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="fok">
          <h3>
            {sentState === "ok"
              ? "¡Listo, recibimos tu consulta!"
              : "No pudimos enviar el formulario"}
          </h3>
          <p>
            {sentState === "ok"
              ? "Te respondemos por WhatsApp a la brevedad. Si querés, adelantá la charla ahora:"
              : "No se perdió nada: escribinos por WhatsApp y te respondemos igual."}
          </p>
          <a
            className="btn wab"
            href={whatsappResultUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={22} /> Seguir por WhatsApp
          </a>
        </div>
      </form>
    );
  }

  return (
    <form id="lead" onSubmit={handleSubmit} noValidate>
      <div className="r2">
        <label>
          Nombre y apellido*
          <input
            className={`fi${errors.nombre ? " err" : ""}`}
            name="nombre"
            required
            placeholder="Nombre y apellido"
            autoComplete="name"
            value={nombre}
            onChange={(e) => updateNombre(e.target.value)}
          />
        </label>
        <label>
          Empresa
          <input
            className="fi"
            name="empresa"
            placeholder="Empresa (opcional)"
            autoComplete="organization"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
          />
        </label>
      </div>
      <label>
        WhatsApp*
        <input
          className={`fi${errors.tel ? " err" : ""}`}
          name="tel"
          type="tel"
          required
          inputMode="tel"
          placeholder="381 555 5555"
          autoComplete="tel"
          value={tel}
          onChange={(e) => updateTel(e.target.value)}
        />
      </label>
      <label>
        Servicio de interés*
        <select
          className={`fi${errors.servicio ? " err" : ""}`}
          name="servicio"
          required
          value={servicio}
          onChange={(e) => updateServicio(e.target.value)}
        >
          <option value="">Elegí una opción</option>
          {LEAD_SERVICE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </label>
      <input
        type="text"
        name="web"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        style={{
          position: "absolute",
          left: -9999,
          opacity: 0,
          height: 0,
          width: 0,
        }}
      />
      <button
        className="btn bl"
        type="submit"
        style={{ width: "100%" }}
        disabled={submitting}
      >
        {submitting ? "Enviando…" : "Quiero mi propuesta →"}
      </button>
      <div className="or">o escribinos directo</div>
      <a
        className="btn wab"
        style={{ width: "100%" }}
        href={WA_BASE_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon size={22} /> Escribinos por WhatsApp
      </a>
      <div className="note">Te respondemos por WhatsApp. Sin compromiso.</div>
    </form>
  );
}
