import { jsPDF } from "jspdf";
import type {
  CampaignRecord,
  ClientRecord,
  PaymentRecord,
} from "@/lib/schemas/domain";
import {
  CICLOS,
  DIAS_LARGO,
  ESTADOS,
  STLAB,
  dLabel,
  fmt,
  nameOf,
  num,
  roasTxt,
  stOf,
  sumPay,
  termAt,
  termsOf,
  toARS,
  todayStr,
  ymLabel,
  type ReportData,
} from "@/lib/dashboard/calculations";

export function pdfSafe(value: unknown): string {
  return String(value ?? "")
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\n\x20-\xFF]/g, "");
}

interface TextOptions {
  size?: number;
  bold?: boolean;
  color?: [number, number, number];
  w?: number;
  x?: number;
  gap?: number;
}

type PdfRowCells = string[] & { rightAlign?: boolean };

export function pdfKit() {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const L = 16;
  const Wd = 178;
  let y = 16;

  const need = (n: number) => {
    if (y + n > 284) {
      doc.addPage();
      y = 16;
    }
  };

  const T = (txt: string, o: TextOptions = {}) => {
    const size = o.size || 10;
    doc.setFont("helvetica", o.bold ? "bold" : "normal");
    doc.setFontSize(size);
    const cc = o.color || [22, 32, 45];
    doc.setTextColor(cc[0], cc[1], cc[2]);
    const lines = doc.splitTextToSize(pdfSafe(txt), o.w || Wd) as string[];
    const lh = size * 0.43;
    need(lines.length * lh + 2);
    for (const ln of lines) {
      doc.text(ln, o.x || L, y + lh * 0.85);
      y += lh;
    }
    y += o.gap == null ? 1.5 : o.gap;
  };

  const H = (title: string) => {
    need(14);
    y += 3;
    doc.setDrawColor(200, 208, 218);
    doc.line(L, y, L + Wd, y);
    y += 2.5;
    T(title, { size: 11.5, bold: true, color: [11, 110, 138], gap: 2 });
  };

  const KV = (k: string, v?: string | null) => {
    need(7);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(90, 100, 115);
    doc.text(pdfSafe(k), L, y + 3.4);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(22, 32, 45);
    const ls = doc.splitTextToSize(pdfSafe(v || "-"), Wd - 46) as string[];
    doc.text(ls, L + 46, y + 3.4);
    y += Math.max(ls.length, 1) * 4.3 + 1;
  };

  const ROW = (
    cells: PdfRowCells,
    widths: number[],
    bold = false,
    rightAlignLast = Boolean(cells.rightAlign)
  ) => {
    need(7);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(9);
    doc.setTextColor(
      bold ? 90 : 22,
      bold ? 100 : 32,
      bold ? 115 : 45
    );
    let x = L;
    cells.forEach((t, i) => {
      const w = widths[i];
      const ls = doc.splitTextToSize(pdfSafe(t), w - 2) as string[];
      const right = i === cells.length - 1 && rightAlignLast;
      doc.text(
        ls[0] || "",
        right ? x + w - 2 : x,
        y + 3.4,
        right ? { align: "right" } : undefined
      );
      x += w;
    });
    y += 5.2;
  };

  return { doc, T, H, KV, ROW };
}

export function clientFichaFilename(clientName: string): string {
  const clean = clientName.replace(/[^\wÁÉÍÓÚáéíóúÑñ ]+/g, "").trim();
  return `Ficha - ${clean || "cliente"}.pdf`;
}

export function generateClientFichaPdf(input: {
  client: ClientRecord;
  payments: PaymentRecord[];
  campaigns: CampaignRecord[];
  usdRate: number;
  today?: string;
}): Blob {
  const { client: c, payments, campaigns, usdRate } = input;
  const today = input.today ?? todayStr();
  const { doc, T, H, KV, ROW } = pdfKit();

  T("PISO 11  ·  Ficha de cliente", {
    size: 9,
    bold: true,
    color: [11, 110, 138],
    gap: 1,
  });
  T(c.name, { size: 20, bold: true, gap: 1 });
  T(
    `Generada el ${dLabel(today)}  ·  Estado: ${ESTADOS[c.status] || c.status || "-"}`,
    { size: 9, color: [90, 100, 115], gap: 2 }
  );

  H("Datos del cliente");
  KV("Contacto", c.contact);
  KV("Teléfono / WhatsApp", c.phone);
  KV("Cómo llegó", c.origin);
  KV("Alta", dLabel(c.startDate));
  if (c.endDate) KV("Baja", dLabel(c.endDate));
  KV("Moneda", c.currency || "ARS");
  KV(
    "Día de cobro",
    c.payDay
      ? `Día ${c.payDay} de cada mes`
      : c.payWeekday !== "" && c.payWeekday != null
        ? `${DIAS_LARGO[Number(c.payWeekday)]} de cada semana`
        : "Sin definir"
  );

  H("Acuerdo vigente");
  const cur = termAt(c, today);
  KV(
    "Valor",
    cur
      ? `${fmt(cur.fee, c.currency)} - ${(CICLOS[cur.cycle] || {}).l || ""}`
      : "Sin acuerdo cargado"
  );
  KV("Rige desde", cur ? dLabel(cur.from) : "-");
  KV("Qué incluye", c.services);
  KV("Acuerdo firmado", c.agreementUrl || "Sin link cargado");

  const tl = termsOf(c);
  if (tl.length) {
    H("Historial de acuerdos");
    ROW(["Desde", "Valor", "Frecuencia", "Nota"], [26, 38, 46, 68], true);
    for (const t of tl.slice().reverse()) {
      ROW(
        [
          dLabel(t.from),
          fmt(t.fee, c.currency),
          (CICLOS[t.cycle] || {}).l || "",
          t.note || "",
        ],
        [26, 38, 46, 68]
      );
    }
  }

  const currentYm = today.slice(0, 7);
  H(`Estado del mes: ${ymLabel(currentYm)}`);
  const st = stOf(c, currentYm, payments, usdRate, today);
  KV("Previsto", fmt(st.exp));
  KV("Cobrado", fmt(st.col));
  KV("Pendiente", fmt(st.pend));
  KV("Estado", STLAB[st.k]);

  const clientPays = payments
    .filter((p) => p.clientId === c.id)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  H("Cobros registrados");
  if (clientPays.length) {
    const w0 = [24, 44, 34, 42, 34];
    ROW(["Fecha", "Concepto", "Medio", "Comprobante", "Monto"], w0, true, true);
    for (const p of clientPays.slice(0, 15)) {
      ROW(
        [
          dLabel(p.date),
          p.concept || "",
          p.method || "",
          p.invoice || "",
          fmt(p.amount, p.currency),
        ],
        w0,
        false,
        true
      );
    }
    T(
      `Total cobrado histórico: ${fmt(sumPay(clientPays, usdRate))}${
        clientPays.length > 15
          ? `  (se listan los últimos 15 de ${clientPays.length})`
          : ""
      }`,
      { size: 9.5, bold: true, gap: 2 }
    );
  } else {
    T("Todavía no hay cobros registrados.", { size: 9.5, color: [90, 100, 115] });
  }

  const clientCamps = campaigns
    .filter((x) => x.clientId === c.id)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  if (clientCamps.length) {
    H("Campañas y ROAS");
    const w1 = [22, 56, 30, 32, 38];
    ROW(
      ["Fecha", "Campaña", "Plataforma", "Inversión", "Ventas / ROAS"],
      w1,
      true,
      true
    );
    for (const x of clientCamps.slice(0, 12)) {
      ROW(
        [
          dLabel(x.date),
          x.name || "",
          x.platform || "",
          fmt(x.spend, x.currency),
          `${fmt(x.revenue, x.currency)}  ${roasTxt(num(x.revenue), num(x.spend))}`,
        ],
        w1,
        false,
        true
      );
    }
    const sp = clientCamps.reduce(
      (s, x) => s + toARS(x.spend, x.currency, usdRate),
      0
    );
    const rv = clientCamps.reduce(
      (s, x) => s + toARS(x.revenue, x.currency, usdRate),
      0
    );
    T(
      `Total invertido: ${fmt(sp)}  ·  Ventas generadas: ${fmt(rv)}  ·  ROAS acumulado: ${roasTxt(rv, sp)}`,
      { size: 9.5, bold: true, gap: 2 }
    );
  }

  if (c.notes) {
    H("Notas");
    T(c.notes, { size: 9.5 });
  }

  return doc.output("blob");
}

export function reportPdfFilename(from: string, to: string): string {
  return `Informe ${from} a ${to}.pdf`;
}

export function generateReportPdf(input: {
  report: ReportData;
  clients: ClientRecord[];
  usdRate: number;
  today?: string;
}): Blob {
  const { report: r, clients, usdRate } = input;
  const today = input.today ?? todayStr();
  const { doc, T, H, KV, ROW } = pdfKit();

  T("PISO 11  ·  Informe de gestión", {
    size: 9,
    bold: true,
    color: [11, 110, 138],
    gap: 1,
  });
  T(`Del ${dLabel(r.from)} al ${dLabel(r.to)}`, {
    size: 20,
    bold: true,
    gap: 1,
  });
  T(
    `Generado el ${dLabel(today)}${
      r.usd
        ? `  ·  Importes en pesos. Los dólares se convirtieron a $ ${num(usdRate).toLocaleString("es-AR")} por dólar.`
        : "  ·  Importes en pesos."
    }`,
    { size: 9, color: [90, 100, 115], gap: 2 }
  );

  H("Resumen del período");
  KV(
    "Cobrado",
    `${fmt(r.cobrado)} en ${r.pays.length} cobro${r.pays.length === 1 ? "" : "s"}`
  );
  KV("Gastos de la agencia", fmt(r.gastos));
  KV("Cobrado menos gastos", fmt(r.neto));
  KV(
    "Clientes con cobro",
    String(r.clients.filter((c) => c.n > 0).length)
  );
  KV("Clientes nuevos", String(r.nuevos.length));
  KV("Bajas", String(r.bajas.length));

  H("Campañas de los clientes");
  KV(
    "Inversión de los clientes",
    `${fmt(r.spend)} (pagada por ellos a las plataformas)`
  );
  KV("Ventas generadas", fmt(r.rev));
  KV("ROAS", roasTxt(r.rev, r.spend));
  KV("Consultas", r.leads ? String(r.leads) : "-");
  KV(
    "Costo por consulta",
    r.leads > 0 && r.spend > 0 ? fmt(r.spend / r.leads) : "-"
  );

  if (r.months.length) {
    H("Meses completos del período");
    const w = [40, 34, 34, 34, 36];
    ROW(
      ["Mes", "Previsto", "Cobrado", "Pendiente", "Gastos"],
      w,
      true,
      true
    );
    for (const m of r.months) {
      ROW(
        [ymLabel(m.ym), fmt(m.exp), fmt(m.col), fmt(m.pend), fmt(m.gastos)],
        w,
        false,
        true
      );
    }
  }

  H("Por cliente");
  if (r.clients.length) {
    const w = [56, 14, 32, 26, 26, 24];
    ROW(
      ["Cliente", "Cobros", "Cobrado", "Inversión", "Ventas", "ROAS"],
      w,
      true,
      true
    );
    for (const c of r.clients) {
      ROW(
        [
          c.name,
          String(c.n),
          fmt(c.cob),
          fmt(c.sp),
          fmt(c.rv),
          roasTxt(c.rv, c.sp),
        ],
        w,
        false,
        true
      );
    }
  } else {
    T("Sin movimientos en el período.", { size: 9.5, color: [90, 100, 115] });
  }

  H("Gastos por categoría");
  if (r.cats.length) {
    const w = [120, 58];
    for (const c of r.cats) {
      ROW([c.l, fmt(c.v)], w, false, true);
    }
  } else {
    T("Sin gastos en el período.", { size: 9.5, color: [90, 100, 115] });
  }

  if (r.camps.length) {
    H("Detalle de campañas");
    const w = [20, 38, 44, 24, 28, 24];
    ROW(
      ["Fecha", "Cliente", "Campaña", "Plataforma", "Inversión", "ROAS"],
      w,
      true,
      true
    );
    const sorted = r.camps
      .slice()
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
      .slice(0, 60);
    for (const x of sorted) {
      ROW(
        [
          dLabel(x.date),
          nameOf(clients, x.clientId),
          x.name || "",
          x.platform || "",
          fmt(x.spend, x.currency),
          roasTxt(
            toARS(x.revenue, x.currency, usdRate),
            toARS(x.spend, x.currency, usdRate)
          ),
        ],
        w,
        false,
        true
      );
    }
  }

  if (r.nuevos.length) {
    H("Clientes nuevos");
    for (const c of r.nuevos) {
      T(
        `${c.name} - alta ${dLabel(c.startDate)}${
          c.origin ? ` - origen: ${c.origin}` : ""
        }`,
        { size: 9.5, gap: 0.5 }
      );
    }
  }

  if (r.bajas.length) {
    H("Bajas");
    for (const c of r.bajas) {
      T(`${c.name} - baja ${dLabel(c.endDate)}`, { size: 9.5, gap: 0.5 });
    }
  }

  return doc.output("blob");
}
