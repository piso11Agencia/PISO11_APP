import { z } from "zod";

const nonPlaceholderString = (name: string) =>
  z
    .string({ message: `Falta configurar ${name}.` })
    .trim()
    .min(1, `Falta configurar ${name}.`)
    .refine(
      (val) => !/PEGAR|YOUR_|REPLACE_ME/i.test(val),
      `${name} contiene un valor de ejemplo; configurá la clave real.`
    );

export const firebaseClientEnvSchema = z.object({
  apiKey: nonPlaceholderString("NEXT_PUBLIC_FIREBASE_API_KEY"),
  authDomain: nonPlaceholderString("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"),
  projectId: nonPlaceholderString("NEXT_PUBLIC_FIREBASE_PROJECT_ID"),
  storageBucket: nonPlaceholderString("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: nonPlaceholderString(
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
  ),
  appId: nonPlaceholderString("NEXT_PUBLIC_FIREBASE_APP_ID"),
});

export type FirebaseClientConfig = z.infer<typeof firebaseClientEnvSchema>;

/**
 * Lee y valida con Zod las variables NEXT_PUBLIC_FIREBASE_* requeridas.
 * Se pasan de forma explícita para que Next.js las reemplace en el bundle de cliente.
 */
export function getFirebaseClientConfig(): FirebaseClientConfig {
  const raw = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  };

  const parsed = firebaseClientEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => i.message).join(" ");
    throw new Error(
      `Configuración de Firebase incompleta o inválida. ${details}`
    );
  }

  return parsed.data;
}

export const contactServerEnvSchema = z.object({
  toEmail: z
    .string()
    .trim()
    .email()
    .default("contacto@agenciapiso11.com.ar"),
  fromEmail: z
    .string()
    .trim()
    .email()
    .default("contacto@agenciapiso11.com.ar"),
  webhookUrl: z.string().trim().url().optional(),
});

export type ContactServerEnv = z.infer<typeof contactServerEnvSchema>;

export function getContactServerEnv(): ContactServerEnv {
  return contactServerEnvSchema.parse({
    toEmail: process.env.CONTACT_TO_EMAIL || undefined,
    fromEmail: process.env.CONTACT_FROM_EMAIL || undefined,
    webhookUrl: process.env.CONTACT_WEBHOOK_URL || undefined,
  });
}

export const firebaseAdminEnvSchema = z.object({
  projectId: nonPlaceholderString("FIREBASE_ADMIN_PROJECT_ID"),
  clientEmail: z
    .string({ message: "Falta configurar FIREBASE_ADMIN_CLIENT_EMAIL." })
    .trim()
    .email("FIREBASE_ADMIN_CLIENT_EMAIL debe ser un email de cuenta de servicio válido."),
  privateKey: nonPlaceholderString("FIREBASE_ADMIN_PRIVATE_KEY").transform(
    (key) => key.replace(/\\n/g, "\n")
  ),
});

export type FirebaseAdminConfig = z.infer<typeof firebaseAdminEnvSchema>;

export function getFirebaseAdminConfig(): FirebaseAdminConfig {
  const raw = {
    projectId:
      process.env.FIREBASE_ADMIN_PROJECT_ID ??
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ??
      "",
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL ?? "",
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "",
  };

  const parsed = firebaseAdminEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => i.message).join(" ");
    throw new Error(
      `Configuración de Firebase Admin incompleta o inválida. ${details}`
    );
  }

  return parsed.data;
}

export const bootstrapSecretSchema = z
  .string()
  .trim()
  .min(16, "BOOTSTRAP_SECRET debe tener al menos 16 caracteres.")
  .refine(
    (val) => !/PEGAR|YOUR_|REPLACE_ME/i.test(val),
    "BOOTSTRAP_SECRET contiene un valor de ejemplo; configurá un secreto real."
  );

export function getBootstrapSecret(): string | null {
  const raw = process.env.BOOTSTRAP_SECRET?.trim() ?? "";
  if (!raw) return null;
  const parsed = bootstrapSecretSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }
  return parsed.data;
}

const DEFAULT_APP_URL = "https://piso-11.vercel.app";

export const emailServerEnvSchema = z.object({
  apiKey: nonPlaceholderString("RESEND_API_KEY"),
  fromEmail: nonPlaceholderString("RESEND_FROM_EMAIL"),
  appUrl: z
    .string()
    .trim()
    .url("NEXT_PUBLIC_APP_URL debe ser una URL válida.")
    .default(DEFAULT_APP_URL)
    .transform((url) => url.replace(/\/+$/, "")),
});

export type EmailServerEnv = z.infer<typeof emailServerEnvSchema>;

/**
 * Lee la configuración de correo Resend en servidor sin lanzar excepciones
 * cuando faltan variables o contienen placeholders de ejemplo.
 */
export function getEmailServerEnv(): EmailServerEnv | null {
  const rawApiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const rawFromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "";
  const rawAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_APP_URL;

  const parsed = emailServerEnvSchema.safeParse({
    apiKey: rawApiKey,
    fromEmail: rawFromEmail,
    appUrl: rawAppUrl,
  });

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}
