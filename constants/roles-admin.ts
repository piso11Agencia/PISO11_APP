import type { ModuleKey } from "@/types/rbac";

export const ROLES_ADMIN_COPY = {
  title: "Roles y Permisos",
  subtitle:
    "Configurá qué módulos puede ver y editar cada rol. Superadmin mantiene acceso total bloqueado.",
  loading: "Cargando matriz de permisos…",
  saving: "Guardando…",
  saveButton: "Guardar cambios",
  resetButton: "Descartar cambios",
  retryButton: "Reintentar",
  saveSuccess: "Matriz de permisos actualizada.",
  saveError: "No se pudieron guardar los permisos.",
  loadError: "No se pudo cargar la matriz de permisos.",
  superadminLockedHint: "Bloqueado (acceso total)",
  viewLabel: "Ver",
  editLabel: "Editar",
} as const;

export const MODULE_LABELS: Record<ModuleKey, string> = {
  dashboard: "Inicio",
  clientes: "Clientes",
  marcas: "Marcas / Workspaces",
  planes: "Planes y Servicios",
  cobranzas: "Cobranzas",
  gastos: "Gastos",
  costos: "Proyección e Informe",
  campanas: "Campañas",
  calendario: "Calendario",
  chats: "Chat IA",
  ia: "Proveedores IA",
  usuarios: "Usuarios",
  configuracion_roles: "Roles y Permisos",
};
