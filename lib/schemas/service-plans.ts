import { z } from "zod";
import { MAX_SERVICE_AMOUNT, serviceCurrencySchema } from "@/lib/schemas/brand-workspace";

export const SERVICE_PLAN_CATEGORIES = [
  "Redes Sociales",
  "Pauta / Ads",
  "Diseño & Branding",
  "Desarrollo Web",
  "IA & Automatización",
  "Consultoría",
  "Otros",
] as const;

export const SERVICE_PLAN_PERIODS = [
  "Mensual",
  "Quincenal",
  "Semanal",
  "Trimestral",
  "Anual",
  "Único",
] as const;

export const servicePlanIdParamSchema = z
  .string()
  .trim()
  .min(1, "El identificador del plan es obligatorio.")
  .max(128, "El identificador del plan es demasiado largo.");

export const servicePlanInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre del plan o servicio es obligatorio.")
    .max(120, "El nombre no puede superar los 120 caracteres."),
  category: z
    .string()
    .trim()
    .min(1, "La categoría es obligatoria.")
    .max(80, "La categoría no puede superar los 80 caracteres."),
  suggestedPeriod: z
    .string()
    .trim()
    .max(80, "El período sugerido no puede superar los 80 caracteres.")
    .default("Mensual"),
  suggestedCurrency: serviceCurrencySchema.default("ARS"),
  referencePrice: z
    .number({ error: "El precio de referencia debe ser un número." })
    .finite("El precio de referencia debe ser un número válido.")
    .min(0, "El precio de referencia no puede ser negativo.")
    .max(
      MAX_SERVICE_AMOUNT,
      `El precio de referencia no puede superar ${MAX_SERVICE_AMOUNT.toLocaleString("es-AR")}.`
    )
    .nullable()
    .optional(),
  notes: z
    .string()
    .trim()
    .max(1000, "Las notas no pueden superar los 1000 caracteres.")
    .optional(),
  active: z.boolean().default(true),
});

export const servicePlanUpdateSchema = servicePlanInputSchema.partial();

export type ServicePlanSchemaInput = z.infer<typeof servicePlanInputSchema>;
export type ServicePlanSchemaUpdate = z.infer<typeof servicePlanUpdateSchema>;
