import { z } from "zod";
import { USER_ROLES } from "@/types/auth";

export { USER_ROLES };

export const userRoleSchema = z.enum(USER_ROLES);

export const assignedClientIdsSchema = z
  .array(z.string().trim().min(1, "ID de cliente inválido."))
  .transform((ids) => Array.from(new Set(ids)));

export const createAdminUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(120, "Máximo 120 caracteres."),
  email: z
    .string()
    .trim()
    .email("Ingresá un mail válido.")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(128, "Máximo 128 caracteres."),
  role: userRoleSchema.default("COLABORADOR"),
  isActive: z.boolean().default(true),
  assignedClientIds: assignedClientIdsSchema.default([]),
});

export const updateAdminUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "El nombre no puede estar vacío.")
      .max(120, "Máximo 120 caracteres.")
      .optional(),
    email: z
      .string()
      .trim()
      .email("Ingresá un mail válido.")
      .transform((v) => v.toLowerCase())
      .optional(),
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres.")
      .max(128, "Máximo 128 caracteres.")
      .optional(),
    role: userRoleSchema.optional(),
    isActive: z.boolean().optional(),
    assignedClientIds: assignedClientIdsSchema.optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    "Enviá al menos un campo para actualizar."
  );

export const changePasswordSchema = z.object({
  newPassword: z
    .string()
    .min(6, "La nueva contraseña debe tener al menos 6 caracteres.")
    .max(128, "Máximo 128 caracteres."),
});
