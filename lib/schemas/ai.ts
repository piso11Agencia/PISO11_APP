import { z } from "zod";
import type { AiModelConfig } from "@/types/ai";

export const AI_PROVIDER_TYPES = [
  "openai",
  "anthropic",
  "gemini",
  "openrouter",
  "opencode",
  "custom",
] as const;

export const aiProviderTypeSchema = z.enum(AI_PROVIDER_TYPES);

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const createAiProviderSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "El nombre del proveedor es obligatorio.")
      .max(80, "El nombre no puede superar los 80 caracteres."),
    type: aiProviderTypeSchema,
    baseUrl: z
      .string()
      .trim()
      .max(300, "La URL base es demasiado larga.")
      .optional(),
    apiKey: z
      .string()
      .trim()
      .max(500, "La API Key es demasiado larga.")
      .optional(),
    isActive: z.boolean().optional().default(true),
  })
  .superRefine((data, ctx) => {
    const cleanUrl = data.baseUrl?.trim() ?? "";
    if (data.type === "custom" && !cleanUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["baseUrl"],
        message: "La URL base es obligatoria para proveedores personalizados.",
      });
      return;
    }
    if (cleanUrl && !isValidHttpUrl(cleanUrl)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["baseUrl"],
        message: "La URL base debe ser una URL válida con http:// o https://.",
      });
    }
  });

export type CreateAiProviderInput = z.infer<typeof createAiProviderSchema>;

export const updateAiProviderSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "El nombre del proveedor no puede estar vacío.")
      .max(80, "El nombre no puede superar los 80 caracteres.")
      .optional(),
    baseUrl: z
      .string()
      .trim()
      .max(300, "La URL base es demasiado larga.")
      .nullable()
      .optional(),
    apiKey: z
      .string()
      .trim()
      .max(500, "La API Key es demasiado larga.")
      .optional(),
    clearApiKey: z.boolean().optional(),
    isActive: z.boolean().optional(),
    enabledModelIds: z
      .array(z.string().trim().min(1).max(160))
      .max(500, "Demasiados modelos seleccionados.")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (typeof data.baseUrl === "string" && data.baseUrl.trim() !== "") {
      if (!isValidHttpUrl(data.baseUrl.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["baseUrl"],
          message: "La URL base debe ser una URL válida con http:// o https://.",
        });
      }
    }
  });

export type UpdateAiProviderInput = z.infer<typeof updateAiProviderSchema>;

export const aiUsageQuerySchema = z.object({
  from: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha 'from' debe tener formato YYYY-MM-DD.")
    .optional(),
  to: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha 'to' debe tener formato YYYY-MM-DD.")
    .optional(),
  providerId: z.string().trim().min(1).max(128).optional(),
  userId: z.string().trim().min(1).max(128).optional(),
});

export type AiUsageQueryInput = z.infer<typeof aiUsageQuerySchema>;

export const aiChatRequestSchema = z.object({
  clientId: z
    .string()
    .trim()
    .min(1, "Seleccioná una marca para iniciar el chat.")
    .max(128, "Identificador de marca inválido."),
  sessionId: z.string().trim().min(1).max(128).optional(),
  providerId: z.string().trim().min(1).max(128).optional(),
  modelId: z
    .string()
    .trim()
    .min(1, "Seleccioná un modelo de IA.")
    .max(160, "Identificador de modelo inválido."),
  message: z
    .string()
    .trim()
    .min(1, "Escribí un mensaje antes de enviar.")
    .max(20_000, "El mensaje supera el máximo de 20.000 caracteres."),
});

export type AiChatRequestInput = z.infer<typeof aiChatRequestSchema>;

// Legacy schemas preserved for compatibility with existing settings UI/routes
export const AI_PROVIDERS = ["openai", "anthropic", "gemini"] as const;

export const aiProviderSchema = z.enum(AI_PROVIDERS);

export const aiModelConfigSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "El ID del modelo es obligatorio.")
    .max(120, "El ID del modelo es demasiado largo."),
  label: z
    .string()
    .trim()
    .min(1, "La etiqueta del modelo es obligatoria.")
    .max(120, "La etiqueta del modelo es demasiado larga."),
  provider: aiProviderSchema,
  isEnabled: z.boolean(),
});

export const aiSettingsUpdateSchema = z.object({
  openaiApiKey: z.string().trim().max(500).optional(),
  anthropicApiKey: z.string().trim().max(500).optional(),
  geminiApiKey: z.string().trim().max(500).optional(),
  clearOpenaiApiKey: z.boolean().optional(),
  clearAnthropicApiKey: z.boolean().optional(),
  clearGeminiApiKey: z.boolean().optional(),
  enabledModels: z.array(aiModelConfigSchema).max(50).optional(),
});

export type AiSettingsUpdateInput = z.infer<typeof aiSettingsUpdateSchema>;

export const DEFAULT_AI_MODELS: AiModelConfig[] = [
  { id: "gpt-4o-mini", label: "GPT-4o mini", provider: "openai", isEnabled: true },
  { id: "gpt-4o", label: "GPT-4o", provider: "openai", isEnabled: false },
  {
    id: "claude-3-5-sonnet-latest",
    label: "Claude 3.5 Sonnet",
    provider: "anthropic",
    isEnabled: true,
  },
  {
    id: "claude-3-5-haiku-latest",
    label: "Claude 3.5 Haiku",
    provider: "anthropic",
    isEnabled: false,
  },
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    provider: "gemini",
    isEnabled: true,
  },
  {
    id: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    provider: "gemini",
    isEnabled: false,
  },
];
