import type { UserRole } from "@/types/auth";
import type {
  ModuleAccess,
  ModuleDefinition,
  ModuleKey,
  RolePermissionRecord,
} from "@/types/rbac";

export type RolePermissionMatrix = Record<UserRole, Record<ModuleKey, ModuleAccess>>;

export interface RolePermissionUpdateItem {
  role: UserRole;
  moduleKey: ModuleKey;
  canView: boolean;
  canEdit: boolean;
}

export interface RolePermissionsListResponse {
  ok: boolean;
  permissions?: RolePermissionRecord[];
  modules?: ModuleDefinition[];
  error?: string;
}

export interface RolePermissionsSaveResponse {
  ok: boolean;
  permissions?: RolePermissionRecord[];
  error?: string;
}
