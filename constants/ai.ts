import type { AiProvider, AiProviderType } from "@/types/ai";

export const AI_PROVIDER_LABELS: Record<AiProvider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
};

export const AI_PROVIDER_TYPE_LABELS: Record<AiProviderType, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  openrouter: "OpenRouter",
  opencode: "OpenCode",
  custom: "Personalizado (OpenAI-Compatible)",
};

export interface AiProviderPreset {
  type: AiProviderType;
  label: string;
  defaultName: string;
  defaultBaseUrl: string;
  requiresBaseUrl: boolean;
  showBaseUrl: boolean;
  apiKeyPlaceholder: string;
  description: string;
}

export const AI_PROVIDER_PRESETS: AiProviderPreset[] = [
  {
    type: "openai",
    label: "OpenAI",
    defaultName: "OpenAI Principal",
    defaultBaseUrl: "https://api.openai.com/v1",
    requiresBaseUrl: false,
    showBaseUrl: true,
    apiKeyPlaceholder: "sk-...",
    description: "API oficial de OpenAI (GPT-4o, o3, etc.).",
  },
  {
    type: "anthropic",
    label: "Anthropic",
    defaultName: "Anthropic Claude",
    defaultBaseUrl: "",
    requiresBaseUrl: false,
    showBaseUrl: false,
    apiKeyPlaceholder: "sk-ant-...",
    description: "API oficial de Anthropic (Claude Sonnet, Haiku, Opus).",
  },
  {
    type: "gemini",
    label: "Google Gemini",
    defaultName: "Google Gemini",
    defaultBaseUrl: "",
    requiresBaseUrl: false,
    showBaseUrl: false,
    apiKeyPlaceholder: "AIza...",
    description: "Google AI Studio / Gemini API.",
  },
  {
    type: "openrouter",
    label: "OpenRouter",
    defaultName: "OpenRouter",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    requiresBaseUrl: false,
    showBaseUrl: true,
    apiKeyPlaceholder: "sk-or-...",
    description: "Acceso unificado a múltiples modelos vía OpenRouter.",
  },
  {
    type: "opencode",
    label: "OpenCode",
    defaultName: "OpenCode Zen",
    defaultBaseUrl: "https://opencode.ai/zen/v1",
    requiresBaseUrl: false,
    showBaseUrl: true,
    apiKeyPlaceholder: "sk-...",
    description: "Endpoint compatible OpenCode (URL editable).",
  },
  {
    type: "custom",
    label: "Personalizado",
    defaultName: "Proveedor Custom",
    defaultBaseUrl: "",
    requiresBaseUrl: true,
    showBaseUrl: true,
    apiKeyPlaceholder: "sk-...",
    description: "Cualquier API compatible con OpenAI (/v1/models y /chat/completions).",
  },
];

export const AI_PROVIDER_CONFIGS: Array<{
  provider: AiProvider;
  label: string;
  placeholder: string;
}> = [
  {
    provider: "openai",
    label: "OpenAI",
    placeholder: "sk-...",
  },
  {
    provider: "anthropic",
    label: "Anthropic",
    placeholder: "sk-ant-...",
  },
  {
    provider: "gemini",
    label: "Google Gemini",
    placeholder: "AIza...",
  },
];

export const AI_SETTINGS_COPY = {
  eyebrow: "Superadmin · Inteligencia Artificial",
  title: "Proveedores BYOK y Telemetría",
  subtitle:
    "Administrá tus API Keys propias, sincronizá modelos reales por cuenta y auditá el consumo de tokens del equipo.",
  tabProviders: "Proveedores y Modelos",
  tabUsage: "Consumo de Tokens",
  addProviderButton: "+ Agregar proveedor",
  loading: "Cargando proveedores de IA…",
  emptyProvidersTitle: "Todavía no hay proveedores configurados",
  emptyProvidersDescription:
    "Agregá tu primer proveedor (OpenAI, Anthropic, Gemini, OpenRouter, OpenCode o Custom) para habilitar modelos en el Chat IA.",
  configuredBadge: "Conectada",
  unconfiguredBadge: "Sin configurar",
  errorBadge: "Error de conexión",
  activeLabel: "Activo",
  inactiveLabel: "Inactivo",
  testButton: "Probar conexión",
  testingButton: "Probando…",
  syncButton: "Sincronizar modelos",
  syncingButton: "Sincronizando…",
  editButton: "Editar / Cambiar key",
  revokeKeyButton: "Revocar key",
  confirmRevokeKey: "¿Revocar la API key guardada?",
  deleteButton: "Eliminar",
  confirmDeleteProvider: "¿Eliminar este proveedor?",
  confirmYes: "Confirmar",
  confirmCancel: "Cancelar",
  modelsTitle: "Modelos sincronizados",
  modelsSearchPlaceholder: "Buscar modelo por nombre o ID…",
  filterAllModels: "Todos",
  filterEnabledModels: "Habilitados",
  emptyModels:
    "No hay modelos sincronizados todavía. Hacé clic en «Sincronizar modelos» para consultar el catálogo real.",
  emptyFilteredModels: "Ningún modelo coincide con el filtro actual.",
  replaceKeyHint: "Dejá vacío para conservar la API key actual.",
  saveSuccess: "Configuración de proveedores IA actualizada.",
  loadError: "No se pudieron cargar los proveedores de IA.",
  saveError: "No se pudo guardar el proveedor.",
  unauthenticated: "Sesión no autenticada. Iniciá sesión para continuar.",
} as const;

export const AI_USAGE_COPY = {
  title: "Consumo de Tokens",
  subtitle: "Métricas de uso real y estimado registradas en cada consulta del Chat IA.",
  loading: "Cargando analítica de consumo…",
  loadError: "No se pudo cargar el consumo de tokens.",
  emptyState: "No hay registros de consumo para los filtros seleccionados.",
  exportCsv: "Exportar CSV",
  kpiTotalTokens: "Total Tokens",
  kpiPromptTokens: "Tokens Entrada",
  kpiCompletionTokens: "Tokens Salida",
  kpiTotalRequests: "Consultas",
  chartDonutTitle: "Distribución de Tokens",
  chartByUser: "Por usuario",
  chartByProvider: "Por proveedor",
  chartBarsTitle: "Ranking por usuario (Entrada vs. Salida)",
  tableTitle: "Detalle por usuario",
  filterAllProviders: "Todos los proveedores",
  filterAllUsers: "Todos los usuarios",
  presetAll: "Todo",
  presetCurrentMonth: "Este mes",
  presetLast30Days: "Últimos 30 días",
  presetPrevMonth: "Mes anterior",
} as const;

export const AI_CHART_COLORS = [
  "#b8ff1f",
  "#7c6eff",
  "#34d399",
  "#38bdf8",
  "#f59e0b",
  "#ff3d81",
  "#a78bfa",
  "#fb7185",
] as const;

export const AI_CHAT_COPY = {
  eyebrow: "Asistente de marca",
  defaultBrandName: "Marca seleccionada",
  newChatButton: "+ Nueva conversación",
  sessionsTitle: "Tus conversaciones",
  emptySessions: "Todavía no tenés conversaciones para esta marca.",
  emptyMessages:
    "Escribí una consulta para generar copys, ideas o respuestas alineadas al manual de esta marca.",
  noModelsAvailable:
    "No hay modelos de IA habilitados con API Key configurada.",
  modelLabel: "Modelo",
  composerPlaceholder: "Escribí tu mensaje… (Enter para enviar, Shift+Enter para salto)",
  sendButton: "Enviar",
  sendingButton: "Generando…",
  streamingLabel: "Escribiendo respuesta…",
  loadModelsError: "No se pudieron cargar los modelos de IA.",
  chatError: "No se pudo completar la respuesta de IA.",
  unauthenticated: "Sesión no autenticada.",
} as const;
