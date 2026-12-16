import type { UserRole } from "@/types/auth";

export const MODULE_KEYS = [
  "dashboard",
  "clientes",
  "marcas",
  "planes",
  "cobranzas",
  "gastos",
  "costos",
  "campanas",
  "calendario",
  "chats",
  "ia",
  "usuarios",
  "configuracion_roles",
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];

export type PermissionAction = "view" | "edit";

export interface ModuleAccess {
  canView: boolean;
  canEdit: boolean;
}

export type PermissionMap = Record<ModuleKey, ModuleAccess>;

export interface RolePermissionRecord {
  /** `${role}__${moduleKey}` */
  id: string;
  role: UserRole;
  moduleKey: ModuleKey;
  canView: boolean;
  /** Invariant: canEdit === true implies canView === true. */
  canEdit: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface ModuleDefinition {
  key: ModuleKey;
  label: string;
  routes: string[];
}

export interface ClientAssignmentRecord {
  /** `${userId}__${clientId}` */
  id: string;
  userId: string;
  clientId: string;
  role: UserRole;
  createdAt: string;
  createdBy: string;
}
