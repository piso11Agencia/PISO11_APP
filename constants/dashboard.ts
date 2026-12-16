import type { UserRole } from "@/types/auth";
import type {
  DashboardTabItem,
  InicioFilterKey,
  ReportPresetKey,
} from "@/types/dashboard";

export const DASHBOARD_TABS: DashboardTabItem[] = [
  { key: "inicio", href: "/gestion", label: "Inicio", moduleKey: "dashboard" },
  {
    key: "clientes",
    href: "/gestion/clientes",
    label: "Clientes",
    moduleKey: "clientes",
  },
  {
    key: "marcas",
    href: "/gestion/marcas",
    label: "Marcas / Workspaces",
    moduleKey: "marcas",
  },
  {
    key: "planes",
    href: "/gestion/planes",
    label: "Planes y Servicios",
    moduleKey: "planes",
  },
  {
    key: "chat",
    href: "/gestion/chat",
    label: "Chat IA",
    moduleKey: "chats",
  },
  {
    key: "cobros",
    href: "/gestion/cobros",
    label: "Cobros",
    moduleKey: "cobranzas",
    adminOnly: true,
  },
  {
    key: "gastos",
    href: "/gestion/gastos",
    label: "Gastos",
    moduleKey: "gastos",
    adminOnly: true,
  },
  {
    key: "campanas",
    href: "/gestion/campanas",
    label: "Campañas",
    moduleKey: "campanas",
    adminOnly: true,
  },
  {
    key: "calendario",
    href: "/gestion/calendario",
    label: "Calendario",
    moduleKey: "calendario",
    adminOnly: true,
  },
  {
    key: "proyeccion",
    href: "/gestion/proyeccion",
    label: "Proyección",
    moduleKey: "costos",
    adminOnly: true,
  },
  {
    key: "informe",
    href: "/gestion/informe",
    label: "Informe",
    moduleKey: "costos",
    adminOnly: true,
  },
  {
    key: "ia",
    href: "/gestion/ia",
    label: "Proveedores IA",
    moduleKey: "ia",
    adminOnly: true,
  },
  {
    key: "usuarios",
    href: "/gestion/usuarios",
    label: "Usuarios",
    moduleKey: "usuarios",
    adminOnly: true,
  },
  {
    key: "roles",
    href: "/gestion/roles",
    label: "Roles y Permisos",
    moduleKey: "configuracion_roles",
    adminOnly: true,
  },
];

export const MONTH_NAMES_ES: string[] = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

export const INICIO_FILTERS: Array<{ key: InicioFilterKey; label: string }> = [
  { key: "todos", label: "Todos" },
  { key: "pend", label: "Pendientes" },
  { key: "ok", label: "Cobrados" },
  { key: "nuevo", label: "Nuevos" },
];

export const REPORT_PRESETS: Array<{ key: ReportPresetKey; label: string }> = [
  { key: "mes", label: "Este mes" },
  { key: "ant", label: "Mes anterior" },
  { key: "3m", label: "Últimos 3 meses" },
  { key: "anio", label: "Este año" },
];

export const PROJECTION_MONTH_OPTIONS: Array<{ value: number; label: string }> =
  [
    { value: 3, label: "3 meses" },
    { value: 6, label: "6 meses" },
    { value: 12, label: "12 meses" },
  ];

export const WEEKDAY_OPTIONS: Array<{
  value: "" | "0" | "1" | "2" | "3" | "4" | "5" | "6";
  label: string;
}> = [
  { value: "", label: "Sin día" },
  { value: "1", label: "Lunes" },
  { value: "2", label: "Martes" },
  { value: "3", label: "Miércoles" },
  { value: "4", label: "Jueves" },
  { value: "5", label: "Viernes" },
  { value: "6", label: "Sábado" },
  { value: "0", label: "Domingo" },
];

export const ROUTES_WITHOUT_MONTH_NAV = new Set<string>([
  "/gestion/clientes",
  "/gestion/marcas",
  "/gestion/planes",
  "/gestion/chat",
  "/gestion/proyeccion",
  "/gestion/informe",
  "/gestion/ia",
  "/gestion/usuarios",
  "/gestion/roles",
]);

export const OTHER_PLAN_VALUE = "__other__";


export const ROLE_LABELS: Record<UserRole, string> = {
  SUPERADMIN: "Superadmin",
  COLABORADOR: "Colaborador",
  COBRANZA: "Cobranza",
  VENTA: "Venta",
  COMMUNITY: "Community",
  CLIENTE: "Cliente",
};

export const LOGIN_COPY = {
  title: "Gestión Piso 11",
  subtitle: "Ingresá con tu mail y tu contraseña.",
  emailLabel: "Mail",
  passwordLabel: "Contraseña",
  submitLabel: "Entrar",
  submittingLabel: "Entrando…",
  resetLabel: "Olvidé mi contraseña",
  showPasswordLabel: "Mostrar contraseña",
  hidePasswordLabel: "Ocultar contraseña",
} as const;


export const INICIO_CLIENTS_PAGE_SIZE = 8;

export const DEFAULT_TABLE_PAGE_SIZE = 10;
