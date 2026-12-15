import {
  backupPayloadSchema,
  MAX_BACKUP_FILE_BYTES,
  type BackupPayload,
  type CampaignRecord,
  type ClientRecord,
  type ExpenseRecord,
  type PaymentRecord,
  type SettingsData,
} from "@/lib/schemas/domain";
import {
  CICLOS,
  DIAS_LARGO,
  ESTADOS,
  nameOf,
  paysIn,
  termAt,
  todayStr,
  type ReportData,
} from "@/lib/dashboard/calculations";

/* ---------- Utilidades CSV ---------- */

export function csvCell(value: unknown): string {
  const s = String(value ?? "");
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(rows: unknown[][]): string {
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\r\n")}`;
}

export function buildCobrosCsv(
  payments: PaymentRecord[],
  clients: ClientRecord[],
  ym: string
): string {
  const rows: unknown[][] = [
    ["Fecha", "Cliente", "Concepto", "Medio", "Monto", "Moneda", "Factura", "Nota"],
  ];
  const sorted = paysIn(payments, ym)
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  for (const p of sorted) {
    rows.push([
      p.date,
      nameOf(clients, p.clientId),
      p.concept,
      p.method,
      p.amount,
      p.currency,
      p.invoice ?? "",
      p.note ?? "",
    ]);
  }
  return toCSV(rows);
}

export function buildGastosCsv(
  expenses: ExpenseRecord[],
  clients: ClientRecord[],
  ym: string
): string {
  const rows: unknown[][] = [
    ["Fecha", "Categoría", "Cliente", "Detalle", "Monto", "Moneda"],
  ];
  const sorted = expenses
    .filter((x) => x.date && x.date.slice(0, 7) === ym)
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  for (const x of sorted) {
    rows.push([
      x.date,
      x.category,
      x.clientId ? nameOf(clients, x.clientId) : "General",
      x.note ?? "",
      x.amount,
      x.currency,
    ]);
  }
  return toCSV(rows);
}

export function buildClientesCsv(
  clients: ClientRecord[],
  today = todayStr()
): string {
  const rows: unknown[][] = [
    [
      "Cliente",
      "Estado",
      "Origen",
      "Contacto",
      "Teléfono",
      "Moneda",
      "Valor vigente",
      "Frecuencia",
      "Día de cobro",
      "Alta",
      "Baja",
    ],
  ];

  for (const c of clients) {
    const t = termAt(c, today);
    const paySchedule = c.payDay
      ? c.payDay
      : c.payWeekday !== "" && c.payWeekday != null
        ? DIAS_LARGO[Number(c.payWeekday)] ?? ""
        : "";
    rows.push([
      c.name,
      ESTADOS[c.status] ?? c.status,
      c.origin ?? "",
      c.contact ?? "",
      c.phone ?? "",
      c.currency,
      t ? t.fee : "",
      t ? CICLOS[t.cycle]?.l ?? "" : "",
      paySchedule,
      c.startDate ?? "",
      c.endDate ?? "",
    ]);
  }
  return toCSV(rows);
}

export function buildReportCsv(
  report: ReportData,
  clients: ClientRecord[]
): string {
  const rows: unknown[][] = [
    ["Tipo", "Fecha", "Cliente", "Concepto o categoría", "Detalle", "Monto", "Moneda"],
  ];

  for (const p of report.pays) {
    rows.push([
      "Cobro",
      p.date,
      nameOf(clients, p.clientId),
      p.concept,
      p.invoice || p.note || "",
      p.amount,
      p.currency,
    ]);
  }
  for (const x of report.exps) {
    rows.push([
      "Gasto",
      x.date,
      x.clientId ? nameOf(clients, x.clientId) : "General",
      x.category,
      x.note || "",
      x.amount,
      x.currency,
    ]);
  }
  for (const x of report.camps) {
    rows.push([
      "Inversión del cliente",
      x.date,
      nameOf(clients, x.clientId),
      x.platform,
      x.name || "",
      x.spend,
      x.currency,
    ]);
  }
  for (const x of report.camps) {
    rows.push([
      "Ventas generadas",
      x.date,
      nameOf(clients, x.clientId),
      x.platform,
      x.name || "",
      x.revenue,
      x.currency,
    ]);
  }

  return toCSV(rows);
}

/* ---------- Respaldo e importación JSON ---------- */

export function buildBackupJson(input: {
  settings: SettingsData;
  clients: ClientRecord[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  campaigns: CampaignRecord[];
}): string {
  const payload = {
    exportado: new Date().toISOString(),
    cotizacion: input.settings,
    clientes: input.clients,
    cobros: input.payments,
    gastos: input.expenses,
    campanas: input.campaigns,
  };
  return JSON.stringify(payload, null, 2);
}

export function backupFilename(today = todayStr()): string {
  return `respaldo-gestion-${today}.json`;
}

export async function parseAndValidateBackupFile(
  file: File
): Promise<BackupPayload> {
  if (!file.name.toLowerCase().endsWith(".json")) {
    throw new Error("El archivo debe tener extensión .json.");
  }
  if (file.size > MAX_BACKUP_FILE_BYTES) {
    throw new Error("El archivo supera el tamaño máximo permitido (5 MB).");
  }

  const text = await file.text();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un respaldo JSON válido.");
  }

  const parsed = backupPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "El archivo no tiene un formato válido."
    );
  }

  return parsed.data;
}

/* ---------- Descarga en navegador ---------- */

export function saveFile(filename: string, data: Blob | string): void {
  const blob =
    data instanceof Blob
      ? data
      : new Blob([data], {
          type: filename.endsWith(".json")
            ? "application/json"
            : "text/csv;charset=utf-8",
        });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1500);
}
