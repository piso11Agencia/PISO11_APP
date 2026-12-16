import { escapeHtml } from "@/lib/email/validation";

export interface EmailLayoutOptions {
  previewText: string;
  badge: string;
  title: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  logoSrc?: string;
}

/** Renders the shared dark-mode Piso 11 responsive table-based email layout. */
export function renderEmailLayout(options: EmailLayoutOptions): string {
  const logoSrc = escapeHtml(options.logoSrc ?? "cid:piso11-logo");
  const previewText = escapeHtml(options.previewText);
  const badge = escapeHtml(options.badge);
  const title = escapeHtml(options.title);
  const ctaLabel = escapeHtml(options.ctaLabel);
  const ctaUrl = escapeHtml(options.ctaUrl);

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#07070b;color:#f4f4f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${previewText}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#07070b;width:100%;margin:0;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#101017;border:1px solid #232332;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #232332;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td align="left" valign="middle">
                      <img src="${logoSrc}" alt="Piso 11" width="120" style="display:block;height:auto;max-width:140px;border:0;" />
                    </td>
                    <td align="right" valign="middle">
                      <span style="display:inline-block;padding:5px 12px;border-radius:999px;background-color:#191926;border:1px solid #2c2c40;color:#b8ff1f;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">
                        ${badge}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.25;font-weight:800;color:#f4f4f8;">
                  ${title}
                </h1>
                ${options.bodyHtml}
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0 8px 0;">
                  <tr>
                    <td align="center" bgcolor="#b8ff1f" style="border-radius:10px;">
                      <a href="${ctaUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 24px;font-size:14px;font-weight:800;color:#0b0b12;text-decoration:none;border-radius:10px;">
                        ${ctaLabel}
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#0b0b12;border-top:1px solid #232332;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#8e8ea3;">
                  Agencia Piso 11 &middot; Plataforma de Gestión y Marcas
                </p>
                <p style="margin:6px 0 0 0;font-size:11px;line-height:1.5;color:#6c6c80;">
                  Este es un mensaje automático. Si necesitás asistencia, respondé a nuestro equipo por tu canal habitual.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
