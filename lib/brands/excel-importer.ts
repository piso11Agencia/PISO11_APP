import * as XLSX from "xlsx";
import {
  BRAND_WORKSPACE_ERRORS,
  MAX_EXCEL_BYTES,
} from "@/constants/brand-workspace";
import { WORKSPACE_SHEETS_BY_ID } from "@/constants/workspace-sheets";
import type {
  ExcelImportPreview,
  ServiceContractItem,
  ServiceCurrency,
  WorkspaceBlockDefinition,
  WorkspaceKvRow,
  WorkspaceTableRow,
} from "@/types/brand-workspace";

const VALID_EXCEL_EXTENSIONS = [".xlsx", ".xls", ".csv"];

function normalizeText(value: unknown): string {
  return String(value ?? "").trim();
}

function normalizeHeaderKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function parseCurrency(raw: string): ServiceCurrency {
  const upper = raw.toUpperCase();
  if (upper.includes("USD") || upper.includes("US$") || upper.includes("DOLAR")) {
    return "USD";
  }
  if (upper.includes("EUR") || upper.includes("€")) {
    return "EUR";
  }
  return "ARS";
}

function parseAmount(raw: string): number {
  const cleaned = raw.replace(/[^\d.,-]/g, "").trim();
  if (!cleaned) return 0;

  // Handle "1.250,50" (es-AR) vs "1250.50" (en-US)
  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");
  let normalized = cleaned;
  if (hasComma && hasDot) {
    if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
      normalized = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      normalized = cleaned.replace(/,/g, "");
    }
  } else if (hasComma) {
    const parts = cleaned.split(",");
    normalized =
      parts[parts.length - 1]?.length === 2
        ? cleaned.replace(",", ".")
        : cleaned.replace(/,/g, "");
  }

  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function buildServiceItemsPreview(
  rows: string[][],
  warnings: string[]
): ServiceContractItem[] {
  const firstRowNormalized = (rows[0] ?? []).map(normalizeHeaderKey);
  const headerIdx = {
    name: firstRowNormalized.findIndex((h) =>
      /(servicio|nombre|concepto|item|producto)/.test(h)
    ),
    amount: firstRowNormalized.findIndex((h) =>
      /(importe|monto|valor|precio|total|amount)/.test(h)
    ),
    currency: firstRowNormalized.findIndex((h) =>
      /(moneda|divisa|currency)/.test(h)
    ),
    period: firstRowNormalized.findIndex((h) =>
      /(periodo|mes|frecuencia|ciclo|period)/.test(h)
    ),
    notes: firstRowNormalized.findIndex((h) =>
      /(nota|detalle|observacion|notes)/.test(h)
    ),
  };

  const hasHeader = headerIdx.name !== -1 || headerIdx.amount !== -1;
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const items: ServiceContractItem[] = [];
  const stamp = Date.now();

  dataRows.forEach((row, index) => {
    const name = normalizeText(
      hasHeader && headerIdx.name !== -1 ? row[headerIdx.name] : row[0]
    );
    if (!name) {
      warnings.push(`Fila ${index + (hasHeader ? 2 : 1)} omitida: falta el nombre del servicio.`);
      return;
    }

    const rawAmount = normalizeText(
      hasHeader && headerIdx.amount !== -1 ? row[headerIdx.amount] : row[1]
    );
    const rawCurrency = normalizeText(
      hasHeader && headerIdx.currency !== -1 ? row[headerIdx.currency] : row[2]
    );
    const period = normalizeText(
      hasHeader && headerIdx.period !== -1 ? row[headerIdx.period] : row[3]
    );
    const notes = normalizeText(
      hasHeader && headerIdx.notes !== -1 ? row[headerIdx.notes] : row[4]
    );

    items.push({
      id: `imp-svc-${stamp}-${index}`,
      name: name.slice(0, 200),
      amount: parseAmount(rawAmount),
      currency: parseCurrency(rawCurrency),
      period: period.slice(0, 80),
      ...(notes ? { notes: notes.slice(0, 500) } : {}),
    });
  });

  return items;
}

function buildTablePreview(
  rows: string[][],
  columns: string[],
  warnings: string[]
): WorkspaceTableRow[] {
  const firstRowNormalized = (rows[0] ?? []).map(normalizeHeaderKey);
  const colNormalized = columns.map(normalizeHeaderKey);

  const mappedIndices = colNormalized.map((colNorm) =>
    firstRowNormalized.findIndex(
      (h) => h === colNorm || (h.length > 2 && colNorm.includes(h))
    )
  );
  const matchedCount = mappedIndices.filter((idx) => idx !== -1).length;
  const useHeaderMapping = matchedCount >= Math.min(2, columns.length);

  const dataRows = useHeaderMapping ? rows.slice(1) : rows;
  const stamp = Date.now();
  const result: WorkspaceTableRow[] = [];

  dataRows.forEach((row, rowIndex) => {
    const cells: Record<string, string> = {};
    let hasValue = false;

    columns.forEach((col, colIndex) => {
      const sourceIndex = useHeaderMapping
        ? mappedIndices[colIndex]
        : colIndex;
      const val =
        sourceIndex != null && sourceIndex >= 0
          ? normalizeText(row[sourceIndex])
          : "";
      if (val) hasValue = true;
      cells[col] = val.slice(0, 20_000);
    });

    if (!hasValue) {
      warnings.push(
        `Fila ${rowIndex + (useHeaderMapping ? 2 : 1)} omitida: sin valores.`
      );
      return;
    }

    result.push({
      id: `imp-row-${stamp}-${rowIndex}`,
      cells,
    });
  });

  return result;
}

function buildKvPreview(
  rows: string[][],
  defaultRows: WorkspaceKvRow[],
  fixedLabels: boolean | undefined
): WorkspaceKvRow[] {
  const stamp = Date.now();
  const firstNorm = (rows[0] ?? []).map(normalizeHeaderKey);
  const hasHeader =
    firstNorm.length >= 2 &&
    /(campo|pregunta|etiqueta|clave|item)/.test(firstNorm[0] ?? "") &&
    /(valor|respuesta|detalle|contenido)/.test(firstNorm[1] ?? "");

  const dataRows = hasHeader ? rows.slice(1) : rows;

  if (fixedLabels && defaultRows.length > 0) {
    const incomingMap = new Map<string, string>();
    for (const row of dataRows) {
      const k = normalizeHeaderKey(row[0] ?? "");
      const v = normalizeText(row[1]);
      if (k && v) incomingMap.set(k, v);
    }

    return defaultRows.map((defRow, index) => {
      const exact = incomingMap.get(normalizeHeaderKey(defRow.label));
      const positional = normalizeText(dataRows[index]?.[1]);
      return {
        ...defRow,
        value: (exact ?? (positional || defRow.value)).slice(0, 20_000),
      };
    });
  }

  return dataRows
    .filter((row) => normalizeText(row[0]) || normalizeText(row[1]))
    .map((row, index) => ({
      id: `imp-kv-${stamp}-${index}`,
      label: (normalizeText(row[0]) || `Campo ${index + 1}`).slice(0, 500),
      value: normalizeText(row[1]).slice(0, 20_000),
    }));
}

function pickTargetBlock(
  blocks: WorkspaceBlockDefinition[]
): WorkspaceBlockDefinition | undefined {
  return (
    blocks.find((b) => b.type === "table") ??
    blocks.find((b) => b.type === "kv")
  );
}

export async function parseExcelForSheet(
  file: File,
  activeSheetId: string
): Promise<ExcelImportPreview> {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = VALID_EXCEL_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  if (!hasValidExt) {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelUnsupported);
  }
  if (file.size > MAX_EXCEL_BYTES) {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelTooLarge);
  }

  const sheetDef = WORKSPACE_SHEETS_BY_ID[activeSheetId];
  if (!sheetDef || sheetDef.kind === "manualMarca") {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelNotApplicable);
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const excelSheetName = workbook.SheetNames[0];
  if (!excelSheetName) {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelEmpty);
  }

  const worksheet = workbook.Sheets[excelSheetName];
  const rawRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: "",
  });

  const rows = rawRows
    .map((r) => (Array.isArray(r) ? r.map(normalizeText) : []))
    .filter((r) => r.some((cell) => cell.length > 0));

  if (rows.length === 0) {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelEmpty);
  }

  const warnings: string[] = [];

  if (sheetDef.kind === "serviceContract") {
    const serviceItems = buildServiceItemsPreview(rows, warnings);
    if (serviceItems.length === 0) {
      throw new Error(BRAND_WORKSPACE_ERRORS.excelEmpty);
    }
    return {
      fileName: file.name,
      excelSheetName,
      targetSheetId: activeSheetId,
      targetLabel: "Servicios Contratados — Detalle de servicios",
      kind: "serviceContractItems",
      serviceItems,
      warnings,
    };
  }

  const targetBlock = pickTargetBlock(sheetDef.blocks);
  if (!targetBlock || targetBlock.type === "richText") {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelNotApplicable);
  }

  if (targetBlock.type === "table") {
    const tableRows = buildTablePreview(rows, targetBlock.columns, warnings);
    if (tableRows.length === 0) {
      throw new Error(BRAND_WORKSPACE_ERRORS.excelEmpty);
    }
    return {
      fileName: file.name,
      excelSheetName,
      targetSheetId: activeSheetId,
      targetBlockId: targetBlock.blockId,
      targetLabel: `${sheetDef.title} — ${targetBlock.title}`,
      kind: "table",
      tableColumns: [...targetBlock.columns],
      tableRows,
      warnings,
    };
  }

  const kvRows = buildKvPreview(
    rows,
    targetBlock.defaultRows,
    targetBlock.fixedLabels
  );
  if (kvRows.length === 0) {
    throw new Error(BRAND_WORKSPACE_ERRORS.excelEmpty);
  }

  return {
    fileName: file.name,
    excelSheetName,
    targetSheetId: activeSheetId,
    targetBlockId: targetBlock.blockId,
    targetLabel: `${sheetDef.title} — ${targetBlock.title}`,
    kind: "kv",
    kvRows,
    warnings,
  };
}
