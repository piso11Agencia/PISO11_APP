import { z } from "zod";

export {
  calculateServiceTotalsByCurrency,
  type ServiceTotalsByCurrency,
} from "@/lib/brands/service-totals";

export const MAX_BRAND_GUIDELINES_CHARS = 100_000;
export const MAX_TONE_OF_VOICE_CHARS = 5_000;
export const MAX_MONTHLY_GOALS_CHARS = 10_000;
export const MAX_BRAND_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export const MAX_CELL_CHARS = 20_000;
export const MAX_RICH_TEXT_CHARS = 50_000;
export const MAX_TABLE_ROWS = 500;
export const MAX_SERVICE_ITEMS = 200;
export const MAX_SERVICE_AMOUNT = 999_999_999;

export const clientIdParamSchema = z
  .string()
  .trim()
  .min(1, "El identificador de cliente es obligatorio.")
  .max(128, "El identificador de cliente es demasiado largo.");

export const serviceCurrencySchema = z.enum(["ARS", "USD", "EUR"], {
  error: "La moneda debe ser ARS, USD o EUR.",
});

export const serviceContractItemSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "El identificador del servicio es obligatorio.")
    .max(128, "El identificador del servicio es demasiado largo."),
  catalogPlanId: z
    .string()
    .trim()
    .max(128, "El identificador del plan no puede superar los 128 caracteres.")
    .optional(),
  name: z
    .string()
    .trim()
    .min(1, "El nombre del servicio es obligatorio.")
    .max(200, "El nombre del servicio no puede superar los 200 caracteres."),
  amount: z
    .number({ error: "El importe debe ser un número." })
    .finite("El importe debe ser un número válido.")
    .min(0, "El importe no puede ser negativo.")
    .max(
      MAX_SERVICE_AMOUNT,
      `El importe no puede superar ${MAX_SERVICE_AMOUNT.toLocaleString("es-AR")}.`
    )
    .nullable()
    .optional(),
  currency: serviceCurrencySchema,
  period: z
    .string()
    .trim()
    .max(80, "El período no puede superar los 80 caracteres.")
    .default(""),
  notes: z
    .string()
    .trim()
    .max(500, "Las notas no pueden superar los 500 caracteres.")
    .optional(),
});

export const serviceContractSchema = z.object({
  adminFields: z
    .record(
      z.string().trim().min(1).max(120),
      z
        .string()
        .trim()
        .max(2_000, "El campo administrativo no puede superar los 2.000 caracteres.")
    )
    .default({}),
  items: z
    .array(serviceContractItemSchema)
    .max(
      MAX_SERVICE_ITEMS,
      `No se pueden cargar más de ${MAX_SERVICE_ITEMS} servicios.`
    )
    .default([]),
});

export const workspaceKvRowSchema = z.object({
  id: z.string().trim().min(1).max(128),
  label: z
    .string()
    .trim()
    .min(1, "La etiqueta de la fila es obligatoria.")
    .max(500, "La etiqueta no puede superar los 500 caracteres."),
  value: z
    .string()
    .trim()
    .max(
      MAX_CELL_CHARS,
      `El valor no puede superar los ${MAX_CELL_CHARS.toLocaleString("es-AR")} caracteres.`
    )
    .default(""),
  fixedLabel: z.boolean().optional(),
});

export const workspaceTableRowSchema = z.object({
  id: z.string().trim().min(1).max(128),
  cells: z
    .record(
      z.string().trim().min(1).max(120),
      z
        .string()
        .trim()
        .max(
          MAX_CELL_CHARS,
          `La celda no puede superar los ${MAX_CELL_CHARS.toLocaleString("es-AR")} caracteres.`
        )
    )
    .default({}),
});

export const workspaceBlockDataSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("kv"),
    rows: z
      .array(workspaceKvRowSchema)
      .max(MAX_TABLE_ROWS, `No se pueden superar las ${MAX_TABLE_ROWS} filas.`),
  }),
  z.object({
    type: z.literal("table"),
    columns: z
      .array(z.string().trim().min(1).max(120))
      .max(50, "La tabla no puede superar las 50 columnas."),
    rows: z
      .array(workspaceTableRowSchema)
      .max(
        MAX_TABLE_ROWS,
        `La tabla no puede superar las ${MAX_TABLE_ROWS} filas.`
      ),
  }),
  z.object({
    type: z.literal("richText"),
    text: z
      .string()
      .trim()
      .max(
        MAX_RICH_TEXT_CHARS,
        `El texto no puede superar los ${MAX_RICH_TEXT_CHARS.toLocaleString("es-AR")} caracteres.`
      ),
  }),
]);

export const sheetIdSchema = z
  .string()
  .trim()
  .min(1, "El identificador de hoja es obligatorio.")
  .max(80, "El identificador de hoja es demasiado largo.")
  .regex(/^[a-z0-9-]+$/, "El identificador de hoja solo admite minúsculas, números y guiones.");

export const workspaceSheetDataSchema = z.object({
  blocks: z
    .record(
      z.string().trim().min(1).max(80),
      workspaceBlockDataSchema
    )
    .default({}),
});

export const brandWorkspaceInputSchema = z.object({
  brandGuidelinesText: z
    .string()
    .trim()
    .max(
      MAX_BRAND_GUIDELINES_CHARS,
      `El manual de marca no puede superar los ${MAX_BRAND_GUIDELINES_CHARS.toLocaleString("es-AR")} caracteres.`
    )
    .optional(),
  toneOfVoice: z
    .string()
    .trim()
    .max(
      MAX_TONE_OF_VOICE_CHARS,
      `El tono de voz no puede superar los ${MAX_TONE_OF_VOICE_CHARS.toLocaleString("es-AR")} caracteres.`
    )
    .optional(),
  monthlyGoals: z
    .string()
    .trim()
    .max(
      MAX_MONTHLY_GOALS_CHARS,
      `Los objetivos mensuales no pueden superar los ${MAX_MONTHLY_GOALS_CHARS.toLocaleString("es-AR")} caracteres.`
    )
    .optional(),
  serviceContract: serviceContractSchema.optional(),
  sheets: z.record(sheetIdSchema, workspaceSheetDataSchema).optional(),
});

export type BrandWorkspaceInputValues = z.infer<typeof brandWorkspaceInputSchema>;

export const pdfFileMetadataSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Falta el nombre del archivo.")
    .refine(
      (name) => name.toLowerCase().endsWith(".pdf"),
      "Solo se admiten archivos con extensión .pdf."
    ),
  type: z
    .string()
    .trim()
    .refine(
      (mime) => mime === "" || mime === "application/pdf",
      "El archivo debe tener tipo MIME application/pdf."
    ),
  size: z
    .number()
    .positive("El archivo PDF está vacío.")
    .max(
      MAX_BRAND_PDF_BYTES,
      "El archivo PDF supera el límite máximo de 10 MB."
    ),
});

export function normalizeExtractedPdfText(rawText: string): string {
  return rawText
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
