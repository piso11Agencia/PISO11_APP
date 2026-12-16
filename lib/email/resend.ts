import { readFile } from "node:fs/promises";
import path from "node:path";
import { Resend } from "resend";
import { buildClientWelcomeEmail } from "@/lib/email/templates/client-welcome";
import { buildUserWelcomeEmail } from "@/lib/email/templates/user-welcome";
import { isSendableEmail } from "@/lib/email/validation";
import { getEmailServerEnv } from "@/lib/schemas/env";

export interface EmailDispatchResult {
  emailSent: boolean;
  emailSkipped?: boolean;
  emailWarning?: string;
}

const LOGO_CONTENT_ID = "piso11-logo";
let cachedLogoBuffer: Buffer | null | undefined;

async function getInlineLogoBuffer(): Promise<Buffer | null> {
  if (cachedLogoBuffer !== undefined) {
    return cachedLogoBuffer;
  }
  try {
    const logoPath = path.join(process.cwd(), "public", "logos", "p11-pos-t.png");
    cachedLogoBuffer = await readFile(logoPath);
  } catch {
    cachedLogoBuffer = null;
  }
  return cachedLogoBuffer;
}

async function sendEmailViaResend(params: {
  to: string;
  subject: string;
  buildContent: (logoSrc: string) => { html: string; text: string };
}): Promise<EmailDispatchResult> {
  if (!isSendableEmail(params.to)) {
    return { emailSent: false, emailSkipped: true };
  }

  const env = getEmailServerEnv();
  if (!env) {
    return {
      emailSent: false,
      emailSkipped: true,
      emailWarning: "Servicio de correo no configurado en el servidor.",
    };
  }

  try {
    const logoBuffer = await getInlineLogoBuffer();
    const logoSrc = logoBuffer
      ? `cid:${LOGO_CONTENT_ID}`
      : `${env.appUrl}/logos/p11-pos-t.png`;

    const { html, text } = params.buildContent(logoSrc);
    const resend = new Resend(env.apiKey);

    const response = await resend.emails.send({
      from: env.fromEmail,
      to: params.to.trim(),
      subject: params.subject,
      html,
      text,
      ...(logoBuffer
        ? {
            attachments: [
              {
                filename: "p11-pos-t.png",
                content: logoBuffer,
                contentId: LOGO_CONTENT_ID,
              },
            ],
          }
        : {}),
    });

    if (response.error) {
      return {
        emailSent: false,
        emailWarning:
          response.error.message || "No se pudo enviar el correo de bienvenida.",
      };
    }

    return { emailSent: true };
  } catch (error: unknown) {
    return {
      emailSent: false,
      emailWarning:
        error instanceof Error
          ? error.message
          : "No se pudo enviar el correo de bienvenida.",
    };
  }
}

/** Sends a fault-tolerant welcome email for a newly created platform user. */
export async function sendUserWelcomeEmail(params: {
  name: string;
  email: string;
  role: string;
}): Promise<EmailDispatchResult> {
  if (!isSendableEmail(params.email)) {
    return { emailSent: false, emailSkipped: true };
  }

  const env = getEmailServerEnv();
  if (!env) {
    return {
      emailSent: false,
      emailSkipped: true,
      emailWarning: "Servicio de correo no configurado en el servidor.",
    };
  }

  const preview = buildUserWelcomeEmail({
    name: params.name,
    email: params.email,
    role: params.role,
    appUrl: env.appUrl,
  });

  return sendEmailViaResend({
    to: params.email,
    subject: preview.subject,
    buildContent: (logoSrc) =>
      buildUserWelcomeEmail({
        name: params.name,
        email: params.email,
        role: params.role,
        appUrl: env.appUrl,
        logoSrc,
      }),
  });
}

/** Sends a fault-tolerant welcome email for a newly onboarded client. */
export async function sendClientWelcomeEmail(params: {
  name: string;
  email?: string | null;
  contact?: string;
  planName?: string;
}): Promise<EmailDispatchResult> {
  if (!isSendableEmail(params.email)) {
    return { emailSent: false, emailSkipped: true };
  }

  const env = getEmailServerEnv();
  if (!env) {
    return {
      emailSent: false,
      emailSkipped: true,
      emailWarning: "Servicio de correo no configurado en el servidor.",
    };
  }

  const preview = buildClientWelcomeEmail({
    name: params.name,
    contact: params.contact,
    planName: params.planName,
    appUrl: env.appUrl,
  });

  return sendEmailViaResend({
    to: params.email!,
    subject: preview.subject,
    buildContent: (logoSrc) =>
      buildClientWelcomeEmail({
        name: params.name,
        contact: params.contact,
        planName: params.planName,
        appUrl: env.appUrl,
        logoSrc,
      }),
  });
}
