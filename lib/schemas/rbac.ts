import { z } from "zod";
import { USER_ROLES } from "@/types/auth";
import { MODULE_KEYS } from "@/types/rbac";

export const moduleKeySchema = z.enum(MODULE_KEYS);

const idSchema = z.string().trim().min(1, "Invalid identifier.");

export const rolePermissionUpdateSchema = z
  .object({
    role: z.enum(USER_ROLES),
    moduleKey: moduleKeySchema,
    canView: z.boolean(),
    canEdit: z.boolean(),
  })
  .transform((input) => ({
    ...input,
    // Invariant: canEdit implies canView.
    canView: input.canEdit ? true : input.canView,
  }))
  .refine(
    (input) =>
      input.role !== "SUPERADMIN" || (input.canView && input.canEdit),
    "SUPERADMIN cannot lose access to any module."
  );

export const updateRolePermissionsSchema = z.object({
  updates: z.array(rolePermissionUpdateSchema).min(1).max(200),
});

export const assignmentsQuerySchema = z.object({
  userId: idSchema.optional(),
  clientId: idSchema.optional(),
});

const uniqueIds = z
  .array(idSchema)
  .transform((ids) => Array.from(new Set(ids)));

export const replaceAssignmentsSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("byUser"),
    userId: idSchema,
    clientIds: uniqueIds,
  }),
  z.object({
    mode: z.literal("byClient"),
    clientId: idSchema,
    userIds: uniqueIds,
  }),
]);

export type RolePermissionUpdate = z.infer<typeof rolePermissionUpdateSchema>;
