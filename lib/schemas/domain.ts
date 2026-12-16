import { z } from "zod";

/* ---------- Constantes de negocio (alineadas a PROYECTO_APP/app.js) ---------- */

export const CLIENT_STATUSES = ["activo", "nuevo", "pausado", "saliente"] as const;
export const CURRENCIES = ["ARS", "USD"] as const;
export const CYCLES = ["mensual", "quincenal", "semanal", "servicio"] as const;

export const CLIENT_ORIGINS = [
  "Referido",
  "Meta Ads",
  "Google Ads",
  "Instagram",
  "WhatsApp",
  "Formulario web",
  "Otro",
] as const;

export const PAYMENT_METHODS = [
  "Transferencia",
  "Efectivo",
  "Mercado Pago",
  "Otro",
] as const;

export const PAYMENT_CONCEPTS = [
  "Fee del período",
  "Servicio puntual",
  "Anticipo",
  "Extra",
] as const;

export const EXPENSE_CATEGORIES = [
  "Publicidad propia: Meta Ads",
  "Publicidad propia: Google Ads",
  "Publicidad propia: YouTube Ads",
  "IA",
  "Herramientas y software",
  "Hosting y dominios",
  "Honorarios y sueldos",
  "Impuestos",
  "Otros",
] as const;

export const CAMPAIGN_PLATFORMS = [
  "Meta Ads",
  "Google Ads",
  "YouTube Ads",
  "TikTok Ads",
  "Otro",
] as const;

export const CAMPAIGN_CHANNELS = [
  "WhatsApp",
  "Formulario",
  "Llamadas",
  "Tienda online",
  "Mensajes de Instagram",
  "Otro",
] as const;

/* ---------- Helpers de validación reutilizables ---------- */

const isoDateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato YYYY-MM-DD.");

const optionalIsoDate = z.union([isoDateString, z.literal("")]).optional();

const nonNegativeNumber = z
  .number({ message: "Debe ser un número válido." })
  .finite("Debe ser un número finito.")
  .min(0, "No puede ser negativo.");

const positiveNumber = z
  .number({ message: "Debe ser un número válido." })
  .finite("Debe ser un número finito.")
  .positive("Debe ser mayor a 0.");

const optionalTrimmedString = (max = 500) =>
  z.string().trim().max(max, `Máximo ${max} caracteres.`).optional();

/* ---------- Esquemas de dominio Firestore ---------- */

export const clientTermSchema = z.object({
  from: isoDateString,
  fee: nonNegativeNumber,
  cycle: z.enum(CYCLES),
  note: optionalTrimmedString(300),
});

export type ClientTerm = z.infer<typeof clientTermSchema>;

export const clientPayDaySchema = z
  .union([
    z.literal(""),
    z.number().int().min(1, "Día mínimo 1.").max(31, "Día máximo 31."),
  ])
  .optional();

export const clientAgreementUrlSchema = z
  .union([
    z.literal(""),
    z
      .string()
      .trim()
      .url("Debe ser una URL válida.")
      .refine(
        (v) => /^https:\/\//i.test(v),
        "El link del acuerdo tiene que empezar con https://"
      ),
  ])
  .optional();

export const clientInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre del cliente es obligatorio.")
    .max(160, "Máximo 160 caracteres."),
  contact: optionalTrimmedString(160),
  email: z
    .union([
      z.literal(""),
      z.string().trim().email("Revisá que el mail del cliente esté bien escrito."),
    ])
    .optional(),
  phone: optionalTrimmedString(60),
  origin: z
    .union([z.enum(CLIENT_ORIGINS), z.literal(""), z.string().trim().max(80)])
    .optional(),
  status: z.enum(CLIENT_STATUSES).default("nuevo"),
  currency: z.enum(CURRENCIES).default("ARS"),
  startDate: optionalIsoDate,
  endDate: optionalIsoDate,
  payDay: clientPayDaySchema,
  payWeekday: z
    .union([z.literal(""), z.enum(["0", "1", "2", "3", "4", "5", "6"])])
    .optional(),
  services: optionalTrimmedString(1000),
  planId: z.string().trim().max(128).optional(),
  planName: optionalTrimmedString(160),
  planCustomDetail: optionalTrimmedString(1000),
  agreementUrl: clientAgreementUrlSchema,
  notes: optionalTrimmedString(2000),
  terms: z.array(clientTermSchema).default([]),
  createdAt: optionalIsoDate,
});

export type ClientInput = z.infer<typeof clientInputSchema>;
export type ClientRecord = ClientInput & { id: string };

export const paymentInputSchema = z.object({
  clientId: z.string().trim().min(1, "Seleccioná un cliente."),
  date: isoDateString,
  amount: positiveNumber,
  currency: z.enum(CURRENCIES).default("ARS"),
  method: z.enum(PAYMENT_METHODS).default("Transferencia"),
  concept: z.enum(PAYMENT_CONCEPTS).default("Fee del período"),
  invoice: optionalTrimmedString(120),
  note: optionalTrimmedString(500),
});

export type PaymentInput = z.infer<typeof paymentInputSchema>;
export type PaymentRecord = PaymentInput & { id: string };

export const expenseInputSchema = z.object({
  date: isoDateString,
  category: z.enum(EXPENSE_CATEGORIES),
  amount: positiveNumber,
  currency: z.enum(CURRENCIES).default("ARS"),
  clientId: z.union([z.string().trim().max(120), z.literal("")]).optional(),
  note: optionalTrimmedString(500),
});

export type ExpenseInput = z.infer<typeof expenseInputSchema>;
export type ExpenseRecord = ExpenseInput & { id: string };

export const campaignInputSchema = z.object({
  clientId: z.string().trim().min(1, "Seleccioná un cliente."),
  name: z
    .string()
    .trim()
    .min(1, "El nombre de la campaña es obligatorio.")
    .max(200, "Máximo 200 caracteres."),
  platform: z.enum(CAMPAIGN_PLATFORMS).default("Meta Ads"),
  channel: z.enum(CAMPAIGN_CHANNELS).default("WhatsApp"),
  date: isoDateString,
  currency: z.enum(CURRENCIES).default("ARS"),
  spend: nonNegativeNumber,
  revenue: nonNegativeNumber,
  leads: nonNegativeNumber.optional(),
  note: optionalTrimmedString(500),
});

export type CampaignInput = z.infer<typeof campaignInputSchema>;
export type CampaignRecord = CampaignInput & { id: string };

export const FX_MODES = ["auto_bna", "manual"] as const;

export type FxMode = (typeof FX_MODES)[number];

export const settingsSchema = z.object({
  usdRate: positiveNumber.default(1500),
  fxMode: z.enum(FX_MODES).default("auto_bna"),
  fxUpdatedAt: z.string().optional(),
});

export type SettingsData = z.infer<typeof settingsSchema>;

export type ClientStatus = (typeof CLIENT_STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];
export type Cycle = (typeof CYCLES)[number];

/* ---------- Respaldo e importación JSON ---------- */

export const MAX_BACKUP_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const recordIdSchema = z.string().trim().min(1, "ID de registro inválido.").max(128);

export const clientBackupRecordSchema = clientInputSchema.extend({
  id: recordIdSchema,
});

export const paymentBackupRecordSchema = paymentInputSchema.extend({
  id: recordIdSchema,
});

export const expenseBackupRecordSchema = expenseInputSchema.extend({
  id: recordIdSchema,
});

export const campaignBackupRecordSchema = campaignInputSchema.extend({
  id: recordIdSchema,
});

export const backupPayloadSchema = z
  .object({
    exportado: z.string().optional(),
    cotizacion: settingsSchema.optional(),
    clientes: z.array(clientBackupRecordSchema).default([]),
    cobros: z.array(paymentBackupRecordSchema).default([]),
    gastos: z.array(expenseBackupRecordSchema).default([]),
    campanas: z.array(campaignBackupRecordSchema).default([]),
  })
  .refine(
    (data) =>
      data.clientes.length +
        data.cobros.length +
        data.gastos.length +
        data.campanas.length >
        0 || Boolean(data.cotizacion),
    "El archivo no tiene datos para importar."
  );

export type BackupPayload = z.infer<typeof backupPayloadSchema>;

/* ---------- Auth (Login / Reset) ---------- */

export const loginInputSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Ingresá tu mail.")
    .email("Revisá que el mail esté bien escrito."),
  password: z.string().min(1, "Ingresá tu contraseña."),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export const resetPasswordInputSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Escribí tu mail para recuperar la contraseña.")
    .email("Revisá que el mail esté bien escrito."),
});

/* ---------- Contacto público (reemplazo de enviar.php) ---------- */

const stripControlChars = (value: string) =>
  value.replace(/[\r\n\t]+/g, " ").trim();

export const contactPayloadSchema = z.object({
  web: z.string().optional().default(""),
  nombre: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(1, "El nombre es obligatorio.")
        .max(120, "Máximo 120 caracteres.")
    ),
  empresa: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  whatsapp: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .max(40, "Máximo 40 caracteres.")
        .refine(
          (val) => val.replace(/\D/g, "").length >= 8,
          "Ingresá un número de WhatsApp válido (al menos 8 dígitos)."
        )
    ),
  servicio: z
    .string()
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(1, "Seleccioná un servicio.")
        .max(120, "Máximo 120 caracteres.")
    ),
  origen: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 300)),
  perfil: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 300)),
  utm_source: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  utm_medium: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  utm_campaign: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  utm_term: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  utm_content: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  gclid: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
  fbclid: z
    .string()
    .optional()
    .default("")
    .transform((v) => stripControlChars(v).slice(0, 120)),
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;
