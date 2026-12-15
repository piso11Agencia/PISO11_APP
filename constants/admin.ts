import type { AdminNavItem } from "@/types/admin";

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { key: "hub", href: "/hub", label: "Hub de IA" },
  { key: "clientes", href: "/admin/clientes", label: "Clientes y Marcas" },
  { key: "cobros", href: "/admin/cobros", label: "Cobros" },
  { key: "gastos", href: "/admin/gastos", label: "Gastos" },
  { key: "campanas", href: "/admin/campanas", label: "Campañas" },
  {
    key: "colaboradores",
    href: "/admin/colaboradores",
    label: "Colaboradores y Permisos",
  },
  {
    key: "configuracion",
    href: "/admin/configuracion",
    label: "Configuración General e IA",
  },
];

export const ADMIN_ROUTES_WITH_MONTH_NAV = new Set<string>([
  "/admin/cobros",
  "/admin/gastos",
  "/admin/campanas",
]);

export const ADMIN_COPY = {
  brandSubtitle: "Admin",
  panelTitle: "Panel de Administración",
  collaboratorsTitle: "Colaboradores y Permisos",
  createCollaboratorBtn: "+ Crear Colaborador",
  editModalTitle: "Editar Permisos / Credenciales",
  createModalTitle: "Crear Colaborador",
  usdSectionTitle: "Cotización del dólar (settings/main)",
  usdFieldLabel: "1 dólar equivale a (ARS)",
  usdSaveBtn: "Guardar cotización",
  usdSavingBtn: "Guardando…",
  usdSuccess: "Cotización USD actualizada.",
} as const;
