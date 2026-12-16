export type ServiceCurrency = "ARS" | "USD" | "EUR";

export interface ServiceContractItem {
  id: string;
  catalogPlanId?: string;
  name: string;
  amount?: number | null;
  currency: ServiceCurrency;
  period: string; // e.g. "Agosto 2024" or "Mensual"
  notes?: string;
}

export interface ServiceContractData {
  adminFields: Record<string, string>;
  items: ServiceContractItem[];
}

export interface WorkspaceKvRow {
  id: string;
  label: string;
  value: string;
  fixedLabel?: boolean;
}

export interface WorkspaceTableRow {
  id: string;
  cells: Record<string, string>;
}

export type WorkspaceBlockData =
  | { type: "kv"; rows: WorkspaceKvRow[] }
  | { type: "table"; columns: string[]; rows: WorkspaceTableRow[] }
  | { type: "richText"; text: string };

export interface WorkspaceSheetData {
  blocks: Record<string, WorkspaceBlockData>;
}

export type WorkspaceSheetCategory =
  | "Comercial"
  | "Negocio & Estrategia"
  | "Audiencia & Mercado"
  | "Marketing, Pauta & SEO"
  | "Operación & Accesos"
  | "Marca & IA";

export type WorkspaceSheetKind = "serviceContract" | "sheet" | "manualMarca";

export type WorkspaceBlockDefinition =
  | {
      blockId: string;
      title: string;
      type: "kv";
      fixedLabels?: boolean;
      defaultRows: WorkspaceKvRow[];
    }
  | {
      blockId: string;
      title: string;
      type: "table";
      columns: string[];
      defaultRows?: WorkspaceTableRow[];
      sensitive?: boolean;
    }
  | {
      blockId: string;
      title: string;
      type: "richText";
      placeholder?: string;
      defaultText?: string;
    };

export interface WorkspaceSheetDefinition {
  sheetId: string;
  title: string;
  category: WorkspaceSheetCategory;
  kind: WorkspaceSheetKind;
  sourceFile?: string;
  description?: string;
  sensitive?: boolean;
  blocks: WorkspaceBlockDefinition[];
}

export interface BrandWorkspaceRecord {
  clientId: string;
  // Legacy fields required by AI chat (loadBrandSystemPrompt)
  brandGuidelinesText: string;
  toneOfVoice: string;
  monthlyGoals: string;
  // Structured workspace fields
  serviceContract: ServiceContractData;
  sheets: Record<string, WorkspaceSheetData>;
  updatedAt: string; // ISO-8601
  updatedBy: string; // email or uid of authenticated user
}

export interface BrandWorkspaceInput {
  brandGuidelinesText?: string;
  toneOfVoice?: string;
  monthlyGoals?: string;
  serviceContract?: ServiceContractData;
  sheets?: Record<string, WorkspaceSheetData>;
}

export type BrandPdfImportMode = "replace" | "append";

export interface BrandWorkspaceGetResponse {
  ok: true;
  clientName: string;
  canEdit: boolean;
  workspace: BrandWorkspaceRecord;
}

export interface BrandWorkspacePutResponse {
  ok: true;
  workspace: BrandWorkspaceRecord;
}

export interface BrandPdfParseResponse {
  ok: true;
  extractedText: string;
  pageCount?: number;
}

export interface BrandWorkspaceEditorProps {
  clientId: string;
  onSaved?: (workspace: BrandWorkspaceRecord) => void;
}

export interface PendingPdfImport {
  extractedText: string;
  pageCount?: number;
  fileName: string;
}

export interface BrandWorkspaceApiError {
  ok?: false;
  error?: string;
}

export type PdfBlockSelection = Record<string, boolean>;

export type ExcelImportTargetKind = "serviceContractItems" | "kv" | "table";

export interface ExcelImportPreview {
  fileName: string;
  excelSheetName: string;
  targetSheetId: string;
  targetBlockId?: string;
  targetLabel: string;
  kind: ExcelImportTargetKind;
  serviceItems?: ServiceContractItem[];
  kvRows?: WorkspaceKvRow[];
  tableColumns?: string[];
  tableRows?: WorkspaceTableRow[];
  warnings: string[];
}
