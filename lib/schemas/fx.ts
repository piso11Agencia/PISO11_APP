import { z } from "zod";
import { FX_MODES } from "@/lib/schemas/domain";

export const dolarApiQuoteSchema = z.object({
  venta: z.number().finite().positive("La cotización de venta debe ser mayor a 0."),
});

export const updateFxSettingsSchema = z
  .object({
    fxMode: z.enum(FX_MODES),
    usdRate: z
      .number()
      .finite("La cotización debe ser un número válido.")
      .positive("La cotización debe ser mayor a 0.")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.fxMode === "manual" && (data.usdRate === undefined || data.usdRate <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["usdRate"],
        message: "Ingresá una cotización manual mayor a 0.",
      });
    }
  });

export type UpdateFxSettingsInput = z.infer<typeof updateFxSettingsSchema>;
