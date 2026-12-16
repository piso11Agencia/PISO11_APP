import { renderEmailLayout } from "@/lib/email/templates/layout";
import { escapeHtml } from "@/lib/email/validation";

export interface ClientWelcomeTemplateParams {
  name: string;
  contact?: string;
  planName?: string;
  appUrl: string;
  logoSrc?: string;
}

/** Renders the welcome email for a newly onboarded client without including credentials. */
export function buildClientWelcomeEmail(params: ClientWelcomeTemplateParams): {
  subject: string;
  html: string;
  text: string;
} {
  const clientName = params.name.trim() || "Cliente";
  const safeClientName = escapeHtml(clientName);
  const contactName = params.contact?.trim();
  const safeContact = contactName ? escapeHtml(contactName) : "";
  const planName = params.planName?.trim();
  const safePlanName = planName ? escapeHtml(planName) : "";
  const loginUrl = `${params.appUrl.replace(/\/+$/, "")}/gestion/login`;

  const greeting = safeContact
    ? `Hola <strong>${safeContact}</strong> (${safeClientName}),`
    : `Hola equipo de <strong>${safeClientName}</strong>,`;

  const summaryRows = [
    `<p style="margin:0${safePlanName ? " 0 8px 0" : ""};font-size:13px;color:#b4b4c4;"><strong style="color:#f4f4f8;">Marca / Cliente:</strong> ${safeClientName}</p>`,
    safePlanName
      ? `<p style="margin:0;font-size:13px;color:#b4b4c4;"><strong style="color:#f4f4f8;">Plan / Servicio:</strong> ${safePlanName}</p>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#f4f4f8;">
      ${greeting}
    </p>
    <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#b4b4c4;">
      ¡Es un placer darles la bienvenida a <strong style="color:#f4f4f8;">Agencia Piso 11</strong>! Ya dimos de alta su espacio de trabajo para que podamos centralizar información, seguimiento y materiales de su marca.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;background-color:#161621;border:1px solid #232332;border-radius:12px;">
      <tr>
        <td style="padding:16px 20px;">
          ${summaryRows}
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0;background-color:#141a10;border:1px solid #354719;border-radius:12px;">
      <tr>
        <td style="padding:14px 18px;">
          <p style="margin:0;font-size:13px;line-height:1.55;color:#d6e8b5;">
            <strong>Acceso al portal:</strong> Si cuentan con usuario habilitado, las credenciales se entregan únicamente por un canal privado por seguridad.
          </p>
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailLayout({
    previewText: `Bienvenidos a Agencia Piso 11 — ${clientName}`,
    badge: "Bienvenida",
    title: "¡Bienvenidos a Piso 11!",
    bodyHtml,
    ctaLabel: "Ir al portal de Piso 11",
    ctaUrl: loginUrl,
    logoSrc: params.logoSrc,
  });

  const text = [
    contactName ? `Hola ${contactName} (${clientName}),` : `Hola equipo de ${clientName},`,
    "",
    "¡Bienvenidos a Agencia Piso 11! Ya dimos de alta su espacio de trabajo.",
    ...(planName ? [`Plan / Servicio: ${planName}`] : []),
    "",
    "Por seguridad, las credenciales de acceso se comparten únicamente por un canal privado.",
    "",
    `Portal: ${loginUrl}`,
  ].join("\n");

  return {
    subject: `¡Bienvenidos a Piso 11, ${clientName}!`,
    html,
    text,
  };
}
