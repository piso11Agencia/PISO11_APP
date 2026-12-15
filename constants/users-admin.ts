import type { UserRole } from "@/types/auth";

export const ADMIN_USER_ROLES: Array<{ value: UserRole; label: string }> = [
  { value: "COLABORADOR", label: "Colaborador" },
  { value: "COBRANZA", label: "Cobranza" },
  { value: "VENTA", label: "Venta" },
  { value: "COMMUNITY", label: "Community" },
  { value: "CLIENTE", label: "Cliente" },
  { value: "SUPERADMIN", label: "Superadmin" },
];

export const USERS_ADMIN_COPY = {
  title: "Usuarios y colaboradores",
  newUserButton: "+ Nuevo usuario",
  loading: "Cargando usuarios…",
  empty: "Todavía no hay usuarios registrados.",
  activeLabel: "Activo",
  inactiveLabel: "Inactivo",
  allBrandsLabel: "Todas las marcas",
  noBrandsAssigned: "Sin marcas asignadas",
  loadError: "No se pudo cargar la lista de usuarios.",
  saveError: "No se pudo guardar el usuario.",
  unauthenticated: "Sesión no autenticada. Iniciá sesión para continuar.",
  createSuccess: "Usuario creado correctamente.",
  updateSuccess: "Usuario actualizado.",
} as const;
