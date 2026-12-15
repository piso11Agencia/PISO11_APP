import type { BrandPdfImportMode, ServiceCurrency } from "@/types/brand-workspace";

export const SERVICE_CURRENCIES: readonly ServiceCurrency[] = [
  "ARS",
  "USD",
  "EUR",
];

export const CURRENCY_LABELS: Record<ServiceCurrency, string> = {
  ARS: "ARS ($)",
  USD: "USD (US$)",
  EUR: "EUR (€)",
};

export const MAX_EXCEL_BYTES = 5 * 1024 * 1024; // 5 MB
export const EXCEL_ACCEPTED_EXTENSIONS = ".xlsx,.xls,.csv";

export const BRAND_WORKSPACE_LABELS = {
  eyebrow: "Workspace de marca",
  defaultClientName: "Marca",
  loadingMessage: "Cargando workspace de marca…",
  readOnlyBadge: "Solo lectura",
  importPdfButton: "Importar desde PDF",
  importingPdfButton: "Extrayendo texto…",
  importExcelButton: "Importar Excel/CSV",
  importingExcelButton: "Leyendo archivo…",
  exportPdfButton: "Exportar PDF",
  exportingPdfButton: "Generando PDF…",
  selectAllPdfButton: "Seleccionar todo",
  deselectAllPdfButton: "Deseleccionar todo",
  saveButton: "Guardar cambios",
  savingButton: "Guardando…",
  toneOfVoiceLabel: "Tono de voz",
  toneOfVoicePlaceholder:
    "Ej: Cercano, profesional, directo. Evitar tecnicismos innecesarios y usar voseo natural.",
  monthlyGoalsLabel: "Objetivos mensuales",
  monthlyGoalsPlaceholder:
    "Ej: Aumentar consultas calificadas por WhatsApp, posicionar la línea premium y sostener ROAS >= 3x.",
  guidelinesLabel: "Manual de marca completo",
  guidelinesPlaceholder:
    "Pegá o importá desde PDF el manual de marca, lineamientos visuales, mensajes clave y restricciones.",
  pdfConflictTitle: "Ya existe contenido en el manual de marca",
  pdfConflictDescription:
    "Elegí cómo querés incorporar el texto extraído del PDF antes de guardar:",
  pdfReplaceButton: "Reemplazar",
  pdfAppendButton: "Anexar",
  pdfCancelButton: "Cancelar",
  excelPreviewTitle: "Vista previa de importación Excel/CSV",
  excelReplaceButton: "Reemplazar datos actuales",
  excelAppendButton: "Agregar a los datos actuales",
  excelCancelButton: "Cancelar",
} as const;

export const BRAND_PDF_IMPORT_MODES: Array<{
  mode: BrandPdfImportMode;
  label: string;
}> = [
  { mode: "replace", label: "Reemplazar contenido actual" },
  { mode: "append", label: "Anexar al final" },
];

export const BRAND_WORKSPACE_ERRORS = {
  unauthenticated: "Sesión no autenticada. Iniciá sesión para editar la marca.",
  loadFailed: "No se pudo cargar el workspace de marca.",
  saveFailed: "No se pudieron guardar los cambios del workspace.",
  pdfFailed: "No se pudo extraer texto del PDF.",
  excelFailed: "No se pudo leer el archivo Excel/CSV.",
  excelTooLarge: "El archivo supera el límite de 5 MB.",
  excelUnsupported: "Formato no compatible. Usá .xlsx, .xls o .csv.",
  excelEmpty: "El archivo no contiene filas con datos.",
  excelNotApplicable:
    "Esta vista no admite importación tabular. Usá 'Importar desde PDF' en Manual de Marca & IA.",
  pdfExportFailed: "No se pudo generar el PDF del workspace.",
  pdfNoSelection: "Seleccioná al menos un bloque para exportar a PDF.",
  readOnly: "Tenés acceso de solo lectura en este workspace.",
} as const;
