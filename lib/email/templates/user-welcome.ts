import { renderEmailLayout } from "@/lib/email/templates/layout";
import { escapeHtml } from "@/lib/email/validation";

export interface UserWelcomeTemplateParams {
  name: string;
  email: string;
  role: string;
  appUrl: string;
  logoSrc?: string;
}

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: "Superadmin",
  COLABORADOR: "Colaborador",
  COBRANZA: "Cobranza",
  VENTA: "Ventas",
  COMMUNITY: "Community",
  CLIENTE: "Cliente",
};

function formatRoleLabel(role: string): string {
  return ROLE_LABELS[role.toUpperCase()] ?? role;
}

/** Renders the welcome email for a newly created platform user without including credentials. */
export function buildUserWelcomeEmail(params: UserWelcomeTemplateParams): {
  subject: string;
  html: string;
  text: string;
} {
  const safeName = escapeHtml(params.name.trim() || "Hola");
  const safeEmail = escapeHtml(params.email.trim());
  const safeRole = escapeHtml(formatRoleLabel(params.role));
  const loginUrl = `${params.appUrl.replace(/\/+$/, "")}/gestion/login`;

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#f4f4f8;">
      Hola <strong>${safeName}</strong>,
    </p>
    <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#b4b4c4;">
      Te damos la bienvenida a la plataforma de gestión de <strong style="color:#f4f4f8;">Piso 11</strong>. Tu cuenta ya fue habilitada con los siguientes datos:
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px 0;background-color:#161621;border:1px solid #232332;border-radius:12px;">
      <tr>
        <td style="padding:16px 20px;">
          <p style="margin:0 0 8px 0;font-size:13px;color:#b4b4c4;">
            <strong style="color:#f4f4f8;">Usuario:</strong> ${safeEmail}
          </p>
          <p style="margin:0;font-size:13px;color:#b4b4c4;">
            <strong style="color:#f4f4f8;">Rol asignado:</strong> ${safeRole}
          </p>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0;background-color:#141a10;border:1px solid #354719;border-radius:12px;">
      <tr>
        <td style="padding:14px 18px;">
          <p style="margin:0;font-size:13px;line-height:1.55;color:#d6e8b5;">
            <strong>Nota de seguridad:</strong> Por seguridad, este correo no incluye tu contraseña. Tus credenciales de acceso te serán compartidas por un canal privado.
          </p>
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailLayout({
    previewText: "Tu acceso a la plataforma de Piso 11 ya está habilitado.",
    badge: "Nuevo Usuario",
    title: "¡Bienvenido a Piso 11!",
    bodyHtml,
    ctaLabel: "Ingresar a Piso 11",
    ctaUrl: loginUrl,
    logoSrc: params.logoSrc,
  });

  const text = [
    `Hola ${params.name.trim() || ""},`,
    "",
    "Te damos la bienvenida a la plataforma de gestión de Piso 11.",
    `Usuario: ${params.email.trim()}`,
    `Rol asignado: ${formatRoleLabel(params.role)}`,
    "",
    "Por seguridad, este correo no incluye tu contraseña. Tus credenciales de acceso te serán compartidas por un canal privado.",
    "",
    `Ingresá desde: ${loginUrl}`,
  ].join("\n");

  return {
    subject: "Bienvenido a la plataforma de Piso 11",
    html,
    text,
  };
}
