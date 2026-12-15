import type { UserRole } from "@/types/auth";

export const HUB_ROLE_LABELS: Record<UserRole, string> = {
  SUPERADMIN: "Superadmin",
  COLABORADOR: "Colaborador",
  COBRANZA: "Cobranza",
  VENTA: "Venta",
  COMMUNITY: "Community",
  CLIENTE: "Cliente",
};

export const HUB_COPY = {
  brandTitle: "PISO 11 · Hub IA",
  brandSelectorLabel: "Marca",
  noBrandsAvailable: "No tenés marcas disponibles.",
  openBrandManualButton: "Manual y Objetivos de Marca",
  changePasswordButton: "Cambiar contraseña",
  signOutButton: "Cerrar sesión",
  newChatButton: "+ Nuevo chat",
  sessionsHeading: "Tus conversaciones",
  emptySessions: "Sin conversaciones todavía.",
  renamePrompt: "Nuevo título para la conversación:",
  deleteConfirm: "¿Eliminar esta conversación? No se puede deshacer.",
  modelLabel: "Modelo",
  noModelsAvailable: "No hay modelos de IA habilitados con API Key configurada.",
  emptyMessages:
    "Escribí una consulta o pedido de copy para trabajar sobre el manual y objetivos de esta marca.",
  composerPlaceholder:
    "Escribí tu mensaje… (Enter envía, Shift+Enter inserta salto de línea)",
  sendButton: "Enviar",
  sendingButton: "Generando…",
  streamingIndicator: "Escribiendo respuesta…",
  copyButton: "Copiar texto",
  copiedButton: "Copiado",
  suspendedTitle: "Acceso suspendido",
  suspendedDescription:
    "Tu cuenta está deshabilitada o no tiene un rol asignado. Contactá a un administrador.",
  verifyingAccess: "Verificando acceso…",
  loadingWorkspace: "Cargando Hub de IA…",
} as const;
