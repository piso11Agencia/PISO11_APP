import { jsPDF } from "jspdf";
import {
  SERVICE_CONTRACT_ADMIN_FIELDS,
  WORKSPACE_SHEETS_CATALOG,
} from "@/constants/workspace-sheets";
import { calculateServiceTotalsByCurrency } from "@/lib/brands/service-totals";
import type {
  PdfBlockSelection,
  ServiceContractData,
  WorkspaceSheetData,
} from "@/types/brand-workspace";

export interface WorkspacePdfExportPayload {
  clientName: string;
  updatedAt?: string;
  serviceContract: ServiceContractData;
  sheets: Record<string, WorkspaceSheetData>;
  toneOfVoice: string;
  monthlyGoals: string;
  brandGuidelinesText: string;
  selectedBlocks: PdfBlockSelection;
}

function pdfSafe(value: unknown): string {
  return String(value ?? "")
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\n\x20-\xFF]/g, "");
}

function slugifyFileName(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "cliente"
  );
}

interface LoadedLogo {
  dataUrl: string;
  widthMm: number;
  heightMm: number;
}

async function loadPlatformLogo(): Promise<LoadedLogo | null> {
  try {
    const response = await fetch("/logos/p11-pos-t.png");
    if (!response.ok) return null;
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Invalid logo data"));
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });

    const dims = await new Promise<{ w: number; h: number }>((resolve) => {
      const img = new Image();
      img.onload = () =>
        resolve({
          w: img.naturalWidth || 200,
          h: img.naturalHeight || 60,
        });
      img.onerror = () => resolve({ w: 200, h: 60 });
      img.src = dataUrl;
    });

    const targetHeight = 10;
    const targetWidth = Math.min(48, (dims.w / dims.h) * targetHeight);
    return { dataUrl, widthMm: targetWidth, heightMm: targetHeight };
  } catch {
    return null;
  }
}

export function getAllPdfBlockKeys(): string[] {
  const keys: string[] = [
    "servicios-contratados:admin",
    "servicios-contratados:items",
  ];

  for (const sheet of WORKSPACE_SHEETS_CATALOG) {
    if (sheet.kind === "sheet") {
      for (const block of sheet.blocks) {
        keys.push(`${sheet.sheetId}:${block.blockId}`);
      }
    }
  }

  keys.push(
    "manual-marca:tone",
    "manual-marca:goals",
    "manual-marca:guidelines"
  );

  return keys;
}

export async function exportWorkspaceToPdf(
  payload: WorkspacePdfExportPayload
): Promise<void> {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const marginX = 16;
  const contentWidth = 178;
  const pageBottom = 280;
  let y = 16;

  const need = (heightMm: number) => {
    if (y + heightMm > pageBottom) {
      doc.addPage();
      y = 18;
    }
  };

  const drawText = (
    text: string,
    opts: {
      size?: number;
      bold?: boolean;
      color?: [number, number, number];
      x?: number;
      w?: number;
      gap?: number;
    } = {}
  ) => {
    const size = opts.size ?? 9.5;
    const color = opts.color ?? [22, 32, 45];
    const x = opts.x ?? marginX;
    const w = opts.w ?? contentWidth;
    const lineHeight = size * 0.43;

    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);

    const lines = doc.splitTextToSize(pdfSafe(text), w) as string[];
    for (const line of lines) {
      need(lineHeight + 1);
      doc.text(line, x, y + lineHeight * 0.82);
      y += lineHeight;
    }
    y += opts.gap ?? 1.5;
  };

  const drawSheetHeader = (title: string, category: string) => {
    need(16);
    y += 3;
    doc.setDrawColor(203, 213, 225);
    doc.line(marginX, y, marginX + contentWidth, y);
    y += 3.5;
    drawText(category.toUpperCase(), {
      size: 7.5,
      bold: true,
      color: [3, 105, 161],
      gap: 0.5,
    });
    drawText(title, {
      size: 12.5,
      bold: true,
      color: [15, 23, 42],
      gap: 2.5,
    });
  };

  const drawBlockTitle = (title: string) => {
    need(9);
    drawText(title, {
      size: 10.5,
      bold: true,
      color: [30, 41, 59],
      gap: 1.5,
    });
  };

  const drawKvRow = (label: string, value: string) => {
    const labelWidth = 56;
    const valueWidth = contentWidth - labelWidth - 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    const labelLines = doc.splitTextToSize(
      pdfSafe(label),
      labelWidth
    ) as string[];
    doc.setFont("helvetica", "normal");
    const valueLines = doc.splitTextToSize(
      pdfSafe(value || "-"),
      valueWidth
    ) as string[];
    const maxLines = Math.max(labelLines.length, valueLines.length, 1);
    const rowHeight = maxLines * 4.2 + 2;

    need(rowHeight);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(71, 85, 105);
    doc.text(labelLines, marginX, y + 3.4);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(valueLines, marginX + labelWidth + 4, y + 3.4);

    y += rowHeight;
    doc.setDrawColor(241, 245, 249);
    doc.line(marginX, y - 0.8, marginX + contentWidth, y - 0.8);
  };

  const drawTable = (columns: string[], rows: string[][]) => {
    if (columns.length === 0) return;
    const colWidth = contentWidth / columns.length;

    need(10);
    doc.setFillColor(241, 245, 249);
    doc.rect(marginX, y, contentWidth, 6.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(51, 65, 85);
    columns.forEach((col, i) => {
      const truncated = doc.splitTextToSize(
        pdfSafe(col),
        colWidth - 2
      ) as string[];
      doc.text(truncated[0] ?? "", marginX + i * colWidth + 1.5, y + 4.4);
    });
    y += 7;

    if (rows.length === 0) {
      drawText("Sin filas cargadas.", {
        size: 8.5,
        color: [100, 116, 139],
        gap: 2,
      });
      return;
    }

    for (const row of rows) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      const cellLines = columns.map((_, i) =>
        doc.splitTextToSize(pdfSafe(row[i] ?? "-"), colWidth - 2) as string[]
      );
      const maxLines = Math.max(...cellLines.map((l) => l.length), 1);
      const rowHeight = maxLines * 3.8 + 2;

      need(rowHeight);
      doc.setTextColor(15, 23, 42);
      cellLines.forEach((lines, i) => {
        doc.text(lines, marginX + i * colWidth + 1.5, y + 3.4);
      });
      y += rowHeight;
      doc.setDrawColor(226, 232, 240);
      doc.line(marginX, y - 0.6, marginX + contentWidth, y - 0.6);
    }
    y += 2;
  };

  // --- Cover / Header ---
  const logo = await loadPlatformLogo();
  if (logo) {
    doc.addImage(logo.dataUrl, "PNG", marginX, y, logo.widthMm, logo.heightMm);
    y += logo.heightMm + 4;
  }

  const exportDate = new Date().toLocaleDateString("es-AR", {
    dateStyle: "long",
  });

  drawText("WORKSPACE DE CLIENTE", {
    size: 8.5,
    bold: true,
    color: [3, 105, 161],
    gap: 0.5,
  });
  drawText(payload.clientName || "Cliente", {
    size: 18,
    bold: true,
    color: [15, 23, 42],
    gap: 1.5,
  });
  drawText(`Exportado el ${exportDate}`, {
    size: 9,
    color: [100, 116, 139],
    gap: 4,
  });

  // --- Render Selected Sections ---
  for (const sheet of WORKSPACE_SHEETS_CATALOG) {
    if (sheet.kind === "serviceContract") {
      const showAdmin = Boolean(
        payload.selectedBlocks["servicios-contratados:admin"]
      );
      const showItems = Boolean(
        payload.selectedBlocks["servicios-contratados:items"]
      );
      if (!showAdmin && !showItems) continue;

      drawSheetHeader(sheet.title, sheet.category);

      if (showAdmin) {
        drawBlockTitle("Ficha Administrativa");
        for (const field of SERVICE_CONTRACT_ADMIN_FIELDS) {
          drawKvRow(field, payload.serviceContract.adminFields[field] ?? "");
        }
        y += 2;
      }

      if (showItems) {
        drawBlockTitle("Detalle de Servicios Contratados");
        const tableRows = payload.serviceContract.items.map((item) => [
          item.name,
          item.period || "-",
          item.currency,
          item.amount == null
            ? "-"
            : item.amount.toLocaleString("es-AR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }),
          item.notes || "-",
        ]);
        drawTable(
          ["Servicio", "Período", "Moneda", "Importe", "Notas"],
          tableRows
        );

        const totals = calculateServiceTotalsByCurrency(
          payload.serviceContract.items
        );
        const totalParts = (["ARS", "USD", "EUR"] as const)
          .filter((curr) => totals[curr] > 0)
          .map(
            (curr) =>
              `${curr} ${totals[curr].toLocaleString("es-AR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`
          );
        if (totalParts.length > 0) {
          drawText(`Totales por moneda: ${totalParts.join("  |  ")}`, {
            size: 9.5,
            bold: true,
            color: [3, 105, 161],
            gap: 3,
          });
        }
      }
      continue;
    }

    if (sheet.kind === "sheet") {
      const selectedSheetBlocks = sheet.blocks.filter((b) =>
        Boolean(payload.selectedBlocks[`${sheet.sheetId}:${b.blockId}`])
      );
      if (selectedSheetBlocks.length === 0) continue;

      drawSheetHeader(sheet.title, sheet.category);
      const sheetData = payload.sheets[sheet.sheetId];

      for (const blockDef of selectedSheetBlocks) {
        drawBlockTitle(blockDef.title);
        const blockData = sheetData?.blocks?.[blockDef.blockId];

        if (blockDef.type === "kv") {
          const rows =
            blockData?.type === "kv" ? blockData.rows : blockDef.defaultRows;
          for (const row of rows) {
            drawKvRow(row.label, row.value);
          }
          y += 2;
        } else if (blockDef.type === "table") {
          const columns =
            blockData?.type === "table" ? blockData.columns : blockDef.columns;
          const rows =
            blockData?.type === "table"
              ? blockData.rows.map((r) => columns.map((c) => r.cells[c] ?? ""))
              : [];
          drawTable(columns, rows);
        } else {
          const text =
            blockData?.type === "richText" ? blockData.text : "";
          drawText(text || "Sin contenido.", {
            size: 9,
            color: text ? [15, 23, 42] : [100, 116, 139],
            gap: 3,
          });
        }
      }
      continue;
    }

    if (sheet.kind === "manualMarca") {
      const showTone = Boolean(payload.selectedBlocks["manual-marca:tone"]);
      const showGoals = Boolean(payload.selectedBlocks["manual-marca:goals"]);
      const showGuidelines = Boolean(
        payload.selectedBlocks["manual-marca:guidelines"]
      );
      if (!showTone && !showGoals && !showGuidelines) continue;

      drawSheetHeader(sheet.title, sheet.category);

      if (showTone) {
        drawBlockTitle("Tono de voz");
        drawText(payload.toneOfVoice || "Sin contenido.", {
          size: 9,
          color: payload.toneOfVoice ? [15, 23, 42] : [100, 116, 139],
          gap: 3,
        });
      }
      if (showGoals) {
        drawBlockTitle("Objetivos mensuales");
        drawText(payload.monthlyGoals || "Sin contenido.", {
          size: 9,
          color: payload.monthlyGoals ? [15, 23, 42] : [100, 116, 139],
          gap: 3,
        });
      }
      if (showGuidelines) {
        drawBlockTitle("Manual de marca completo");
        drawText(payload.brandGuidelinesText || "Sin contenido.", {
          size: 9,
          color: payload.brandGuidelinesText ? [15, 23, 42] : [100, 116, 139],
          gap: 3,
        });
      }
    }
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `PISO 11 - Página ${p} de ${totalPages}`,
      marginX,
      290
    );
  }

  const fileName = `workspace-${slugifyFileName(payload.clientName)}.pdf`;
  doc.save(fileName);
}
