import { USER_ROLES, type UserRole } from "@/types/auth";
import {
  MODULE_KEYS,
  type ModuleAccess,
  type ModuleDefinition,
  type ModuleKey,
  type PermissionMap,
} from "@/types/rbac";

export const MODULE_DEFINITIONS: ModuleDefinition[] = [
  { key: "dashboard", label: "Dashboard", routes: ["/gestion"] },
  {
    key: "clientes",
    label: "Clientes",
    routes: ["/gestion/clientes", "/admin/clientes"],
  },
  {
    key: "marcas",
    label: "Marcas",
    routes: ["/gestion/marcas", "/hub", "/api/brands/[clientId]"],
  },
  {
    key: "planes",
    label: "Planes y Servicios",
    routes: ["/gestion/planes", "/api/service-plans"],
  },
  {
    key: "cobranzas",
    label: "Cobranzas",
    routes: ["/gestion/cobros", "/admin/cobros"],
  },
  {
    key: "gastos",
    label: "Gastos",
    routes: ["/gestion/gastos", "/admin/gastos"],
  },
  {
    key: "costos",
    label: "Costos",
    routes: ["/gestion/proyeccion", "/gestion/informe"],
  },
  {
    key: "campanas",
    label: "Campañas",
    routes: ["/gestion/campanas", "/admin/campanas"],
  },
  { key: "calendario", label: "Calendario", routes: ["/gestion/calendario"] },
  {
    key: "chats",
    label: "Chats",
    routes: ["/gestion/chat", "/hub", "/api/ai/chat", "/api/ai/models"],
  },
  {
    key: "ia",
    label: "IA",
    routes: ["/gestion/ia", "/admin/configuracion", "/api/admin/ai-settings"],
  },
  {
    key: "usuarios",
    label: "Usuarios",
    routes: [
      "/gestion/usuarios",
      "/admin/colaboradores",
      "/api/admin/users",
      "/api/admin/assignments",
    ],
  },
  {
    key: "configuracion_roles",
    label: "Configuración de roles",
    routes: ["/gestion/roles", "/admin/roles", "/api/admin/role-permissions"],
  },
];

const V: ModuleAccess = { canView: true, canEdit: false };
const E: ModuleAccess = { canView: true, canEdit: true };
const N: ModuleAccess = { canView: false, canEdit: false };

function matrix(overrides: Partial<Record<ModuleKey, ModuleAccess>>): PermissionMap {
  const out = {} as PermissionMap;
  for (const key of MODULE_KEYS) {
    out[key] = { ...(overrides[key] ?? N) };
  }
  return out;
}

export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, PermissionMap> = {
  SUPERADMIN: matrix(Object.fromEntries(MODULE_KEYS.map((k) => [k, E]))),
  COLABORADOR: matrix({
    dashboard: V,
    clientes: V,
    marcas: E,
    planes: V,
    calendario: V,
    chats: E,
  }),
  COBRANZA: matrix({
    dashboard: V,
    clientes: V,
    planes: V,
    cobranzas: E,
    gastos: E,
    costos: E,
  }),
  VENTA: matrix({
    dashboard: V,
    clientes: E,
    marcas: V,
    planes: V,
    campanas: V,
    calendario: V,
  }),
  COMMUNITY: matrix({
    dashboard: V,
    clientes: V,
    marcas: E,
    campanas: E,
    calendario: E,
    chats: E,
  }),
  CLIENTE: matrix({
    dashboard: V,
    clientes: V,
    marcas: V,
    chats: E,
  }),
};

export function permissionDocId(role: UserRole, moduleKey: ModuleKey): string {
  return `${role}__${moduleKey}`;
}

export function assignmentDocId(userId: string, clientId: string): string {
  return `${userId}__${clientId}`;
}

export function listDefaultPermissionEntries(): Array<{
  role: UserRole;
  moduleKey: ModuleKey;
  access: ModuleAccess;
}> {
  const entries: Array<{
    role: UserRole;
    moduleKey: ModuleKey;
    access: ModuleAccess;
  }> = [];
  for (const role of USER_ROLES) {
    for (const moduleKey of MODULE_KEYS) {
      entries.push({
        role,
        moduleKey,
        access: DEFAULT_ROLE_PERMISSIONS[role][moduleKey],
      });
    }
  }
  return entries;
}
