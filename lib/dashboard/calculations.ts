import type {
  CampaignRecord,
  ClientRecord,
  ClientStatus,
  ClientTerm,
  Currency,
  Cycle,
  ExpenseRecord,
  PaymentRecord,
} from "@/lib/schemas/domain";

/* ---------- Constantes de formato y ciclos ---------- */

export const MESES = [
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
] as const;

export const DIAS_CORTOS = [
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
  "Dom",
] as const;

export const DIAS_LARGO = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

export const CICLOS: Record<Cycle, { l: string; f: number }> = {
  mensual: { l: "Mensual", f: 1 },
  quincenal: { l: "Quincenal (2 por mes)", f: 2 },
  semanal: { l: "Semanal (4 por mes)", f: 4 },
  servicio: { l: "Por servicio (variable)", f: 0 },
};

export const ESTADOS: Record<ClientStatus, string> = {
  activo: "Activo",
  nuevo: "Nuevo",
  pausado: "Pausado",
  saliente: "Saliente",
};

export type PaymentStateKey = "ok" | "parcial" | "pend" | "prog" | "na";

export const STLAB: Record<PaymentStateKey, string> = {
  ok: "Cobrado",
  parcial: "Parcial",
  pend: "Pendiente",
  prog: "Programado",
  na: "Sin cobro previsto",
};

const STATE_ORDER: Record<PaymentStateKey, number> = {
  pend: 0,
  parcial: 1,
  prog: 2,
  na: 3,
  ok: 4,
};

/* ---------- Utilidades de fecha, número y formato ---------- */

const pad2 = (n: number): string => String(n).padStart(2, "0");

export function dstr(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function todayStr(): string {
  return dstr(new Date());
}

export function ymStart(ym: string): string {
  return `${ym}-01`;
}

export function ymEnd(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${ym}-${pad2(new Date(y, m, 0).getDate())}`;
}

export function addM(ym: string, n: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

export function ymLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${MESES[(m - 1 + 12) % 12]} ${y}`;
}

export function dLabel(s?: string | null): string {
  if (!s) return "-";
  const p = s.split("-");
  if (p.length !== 3) return s;
  return `${p[2]}/${p[1]}/${p[0]}`;
}

export function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function nameOf(clients: ClientRecord[], id: string): string {
  const c = clients.find((x) => x.id === id);
  return c ? c.name : "(cliente eliminado)";
}

export function fmt(n: unknown, currency: Currency = "ARS"): string {
  const v = num(n);
  const s = Math.abs(v).toLocaleString("es-AR", {
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  });
  return `${v < 0 ? "-" : ""}${currency === "USD" ? "US$ " : "$ "}${s}`;
}

export function fmtK(n: number): string {
  const v = Math.abs(n);
  const s =
    v >= 1e6
      ? `${(v / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 2 })} M`
      : v >= 1e3
        ? `${Math.round(v / 1e3).toLocaleString("es-AR")} k`
        : String(Math.round(v));
  return `$${s}`;
}

export function toARS(
  amount: unknown,
  currency: Currency = "ARS",
  usdRate = 1500
): number {
  const safeRate = num(usdRate) || 1;
  return currency === "USD" ? num(amount) * safeRate : num(amount);
}

export function roasTxt(rev: number, spend: number): string {
  return spend > 0
    ? `${(rev / spend).toLocaleString("es-AR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}x`
    : "-";
}

export function pct(a: number, b: number): number {
  return b > 0 ? Math.round((a / b) * 100) : 0;
}

/* ---------- Lógica de acuerdos y cobros ---------- */

export function termsOf(client: Pick<ClientRecord, "terms">): ClientTerm[] {
  return (Array.isArray(client.terms) ? client.terms : [])
    .slice()
    .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
}

export function termAt(
  client: Pick<ClientRecord, "terms">,
  date: string
): ClientTerm | null {
  let result: ClientTerm | null = null;
  for (const t of termsOf(client)) {
    if (t.from <= date) {
      result = t;
    }
  }
  return result;
}

export function activeIn(
  client: Pick<ClientRecord, "startDate" | "endDate" | "status">,
  ym: string,
  today = todayStr()
): boolean {
  const s = ymStart(ym);
  const e = ymEnd(ym);
  if (client.startDate && client.startDate > e) return false;
  if (client.endDate) return s <= client.endDate;
  if (
    (client.status === "saliente" || client.status === "pausado") &&
    s > today
  ) {
    return false;
  }
  return true;
}

export interface ExpectedFeeResult {
  amt: number;
  cur: Currency;
  t: ClientTerm | null;
}

export function expOf(
  client: ClientRecord,
  ym: string,
  today = todayStr()
): ExpectedFeeResult {
  const cur: Currency = client.currency || "ARS";
  if (!activeIn(client, ym, today)) return { amt: 0, cur, t: null };
  const t = termAt(client, ymEnd(ym));
  if (!t) return { amt: 0, cur, t: null };
  const f = (CICLOS[t.cycle] || CICLOS.mensual).f;
  return { amt: num(t.fee) * f, cur, t };
}

export function paysIn(
  payments: PaymentRecord[],
  ym: string,
  clientId?: string
): PaymentRecord[] {
  return payments.filter(
    (p) => p.date && p.date.slice(0, 7) === ym && (!clientId || p.clientId === clientId)
  );
}

export function sumPay(payments: PaymentRecord[], usdRate = 1500): number {
  return payments.reduce(
    (sum, p) => sum + toARS(p.amount, p.currency || "ARS", usdRate),
    0
  );
}

export interface ClientMonthStatus {
  exp: number;
  col: number;
  pend: number;
  k: PaymentStateKey;
  e: ExpectedFeeResult;
}

export function stOf(
  client: ClientRecord,
  ym: string,
  payments: PaymentRecord[],
  usdRate = 1500,
  today = todayStr()
): ClientMonthStatus {
  const e = expOf(client, ym, today);
  const exp = toARS(e.amt, e.cur, usdRate);
  const col = sumPay(paysIn(payments, ym, client.id), usdRate);
  let k: PaymentStateKey;
  if (exp <= 0) {
    k = col > 0 ? "ok" : "na";
  } else if (col >= exp - 1) {
    k = "ok";
  } else if (col > 0) {
    k = "parcial";
  } else {
    k = ymStart(ym) > today ? "prog" : "pend";
  }
  return { exp, col, pend: Math.max(exp - col, 0), k, e };
}

export interface DashboardDataset {
  clients: ClientRecord[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  campaigns: CampaignRecord[];
  usdRate: number;
}

export interface MonthClientRow {
  c: ClientRecord;
  s: ClientMonthStatus;
}

export interface MonthStats {
  rows: MonthClientRow[];
  exp: number;
  colExp: number;
  pend: number;
  pendN: number;
  col: number;
  gastos: number;
  neto: number;
  spend: number;
  rev: number;
  camps: CampaignRecord[];
}

export function monthStats(
  data: DashboardDataset,
  ym: string,
  today = todayStr()
): MonthStats {
  const rows: MonthClientRow[] = data.clients
    .filter((c) => activeIn(c, ym, today))
    .map((c) => ({
      c,
      s: stOf(c, ym, data.payments, data.usdRate, today),
    }));

  rows.sort(
    (a, b) =>
      STATE_ORDER[a.s.k] - STATE_ORDER[b.s.k] ||
      a.c.name.localeCompare(b.c.name, "es")
  );

  const exp = rows.reduce((s, r) => s + r.s.exp, 0);
  const colExp = rows.reduce((s, r) => s + Math.min(r.s.col, r.s.exp), 0);
  const pend = rows.reduce((s, r) => s + r.s.pend, 0);
  const pendN = rows.filter(
    (r) => r.s.pend > 0 && r.s.k !== "prog"
  ).length;
  const col = sumPay(paysIn(data.payments, ym), data.usdRate);
  const gastos = data.expenses
    .filter((x) => x.date && x.date.slice(0, 7) === ym)
    .reduce(
      (s, x) => s + toARS(x.amount, x.currency || "ARS", data.usdRate),
      0
    );
  const camps = data.campaigns.filter((x) => x.date && x.date.slice(0, 7) === ym);
  const spend = camps.reduce(
    (s, x) => s + toARS(x.spend, x.currency || "ARS", data.usdRate),
    0
  );
  const rev = camps.reduce(
    (s, x) => s + toARS(x.revenue, x.currency || "ARS", data.usdRate),
    0
  );

  return {
    rows,
    exp,
    colExp,
    pend,
    pendN,
    col,
    gastos,
    neto: col - gastos,
    spend,
    rev,
    camps,
  };
}

export function pendingCount(
  data: DashboardDataset,
  ym: string,
  today = todayStr()
): number {
  return monthStats(data, ym, today).rows.filter(
    (r) => r.s.k === "pend" || r.s.k === "parcial"
  ).length;
}

/* ---------- Calendario ---------- */

export interface CalendarEvent {
  c: ClientRecord;
  amt: number;
  k: "m" | "q" | "s";
}

export interface CalendarEventsResult {
  ev: Record<number, CalendarEvent[]>;
  nod: ClientRecord[];
  dim: number;
}

export function calEvents(
  clients: ClientRecord[],
  ym: string,
  today = todayStr()
): CalendarEventsResult {
  const [y, m] = ym.split("-").map(Number);
  const dim = new Date(y, m, 0).getDate();
  const ev: Record<number, CalendarEvent[]> = {};
  const nod: ClientRecord[] = [];

  const add = (day: number, c: ClientRecord, amt: number, k: "m" | "q" | "s") => {
    if (!ev[day]) ev[day] = [];
    ev[day].push({ c, amt, k });
  };

  for (const c of clients) {
    const e = expOf(c, ym, today);
    if (!e.t) continue;
    const cy = e.t.cycle;
    const fee = num(e.t.fee);

    if (cy === "mensual" || cy === "quincenal") {
      if (!c.payDay) {
        nod.push(c);
        continue;
      }
      if (cy === "mensual") {
        add(Math.min(num(c.payDay), dim), c, fee, "m");
      } else {
        const d1 = ((num(c.payDay) - 1) % 15) + 1;
        add(d1, c, fee, "q");
        add(Math.min(d1 + 15, dim), c, fee, "q");
      }
    } else if (cy === "semanal") {
      if (c.payWeekday === "" || c.payWeekday == null) {
        nod.push(c);
        continue;
      }
      for (let d = 1; d <= dim; d++) {
        if (new Date(y, m - 1, d).getDay() === Number(c.payWeekday)) {
          add(d, c, fee, "s");
        }
      }
    }
  }

  return { ev, nod, dim };
}

/* ---------- Proyección ---------- */

export interface ProjectionParams {
  months: number;
  pct: number;
  every: number;
  gastos: number | null;
}

export interface ProjectionRow {
  ym: string;
  inc: number;
  g: number;
  net: number;
  acc: number;
}

export interface ProjectionResult {
  out: ProjectionRow[];
  g: number;
}

export function buildProjection(
  data: Pick<DashboardDataset, "clients" | "expenses" | "usdRate">,
  params: ProjectionParams,
  today = todayStr()
): ProjectionResult {
  const cm = today.slice(0, 7);
  const n = params.months;
  const out: ProjectionRow[] = [];

  let g = params.gastos;
  if (g == null || !Number.isFinite(g)) {
    let s = 0;
    let k = 0;
    for (let i = 1; i <= 3; i++) {
      const ym = addM(cm, -i);
      const v = data.expenses
        .filter((x) => x.date && x.date.slice(0, 7) === ym)
        .reduce(
          (a, x) => a + toARS(x.amount, x.currency || "ARS", data.usdRate),
          0
        );
      if (v > 0) {
        s += v;
        k++;
      }
    }
    g = k ? Math.round(s / k) : 0;
  }

  const factor = num(params.pct) / 100;
  const every = Math.max(1, Math.round(num(params.every)) || 1);
  let acc = 0;

  for (let i = 0; i < n; i++) {
    const ym = addM(cm, i);
    let inc = 0;
    for (const c of data.clients) {
      const e = expOf(c, ym, today);
      if (!e.t) continue;
      let a = toARS(e.amt, e.cur, data.usdRate);
      const curT = termAt(c, ymEnd(cm));
      if (factor && curT && e.t.from === curT.from) {
        a *= Math.pow(1 + factor, Math.floor(i / every));
      }
      inc += a;
    }
    acc += inc - g;
    out.push({ ym, inc, g, net: inc - g, acc });
  }

  return { out, g };
}

/* ---------- Informe por rango de fechas ---------- */

export interface ReportClientRow {
  id: string;
  name: string;
  n: number;
  cob: number;
  sp: number;
  rv: number;
}

export interface ReportCategoryRow {
  l: string;
  v: number;
}

export interface ReportMonthRow {
  ym: string;
  exp: number;
  col: number;
  pend: number;
  gastos: number;
}

export interface ReportData {
  from: string;
  to: string;
  pays: PaymentRecord[];
  exps: ExpenseRecord[];
  camps: CampaignRecord[];
  cobrado: number;
  gastos: number;
  neto: number;
  spend: number;
  rev: number;
  leads: number;
  clients: ReportClientRow[];
  cats: ReportCategoryRow[];
  months: ReportMonthRow[];
  nuevos: ClientRecord[];
  bajas: ClientRecord[];
  usd: boolean;
}

export function buildReport(
  data: DashboardDataset,
  rawFrom: string,
  rawTo: string,
  today = todayStr()
): ReportData {
  let from = rawFrom;
  let to = rawTo;
  if (from > to) {
    const tmp = from;
    from = to;
    to = tmp;
  }

  const pays = data.payments.filter(
    (p) => p.date && p.date >= from && p.date <= to
  );
  const exps = data.expenses.filter(
    (x) => x.date && x.date >= from && x.date <= to
  );
  const camps = data.campaigns.filter(
    (x) => x.date && x.date >= from && x.date <= to
  );

  const cobrado = sumPay(pays, data.usdRate);
  const gastos = exps.reduce(
    (s, x) => s + toARS(x.amount, x.currency || "ARS", data.usdRate),
    0
  );
  const spend = camps.reduce(
    (s, x) => s + toARS(x.spend, x.currency || "ARS", data.usdRate),
    0
  );
  const rev = camps.reduce(
    (s, x) => s + toARS(x.revenue, x.currency || "ARS", data.usdRate),
    0
  );
  const leads = camps.reduce((s, x) => s + num(x.leads), 0);

  const by: Record<string, ReportClientRow> = {};
  const ensureRow = (id: string) => {
    if (!by[id]) {
      by[id] = { id, name: nameOf(data.clients, id), n: 0, cob: 0, sp: 0, rv: 0 };
    }
    return by[id];
  };

  for (const p of pays) {
    const r = ensureRow(p.clientId);
    r.n++;
    r.cob += toARS(p.amount, p.currency || "ARS", data.usdRate);
  }
  for (const x of camps) {
    const r = ensureRow(x.clientId);
    r.sp += toARS(x.spend, x.currency || "ARS", data.usdRate);
    r.rv += toARS(x.revenue, x.currency || "ARS", data.usdRate);
  }

  const clients = Object.values(by).sort(
    (a, b) => b.cob - a.cob || a.name.localeCompare(b.name, "es")
  );

  const catMap: Record<string, number> = {};
  for (const x of exps) {
    const k = x.category || "Otros";
    catMap[k] =
      (catMap[k] || 0) + toARS(x.amount, x.currency || "ARS", data.usdRate);
  }
  const cats = Object.entries(catMap)
    .map(([l, v]) => ({ l, v }))
    .sort((a, b) => b.v - a.v);

  const months: ReportMonthRow[] = [];
  let guard = 0;
  for (
    let ym = from.slice(0, 7);
    ym <= to.slice(0, 7) && guard < 120;
    ym = addM(ym, 1), guard++
  ) {
    if (ymStart(ym) >= from && ymEnd(ym) <= to) {
      const ms = monthStats(data, ym, today);
      months.push({
        ym,
        exp: ms.exp,
        col: ms.col,
        pend: ms.pend,
        gastos: ms.gastos,
      });
    }
  }

  const nuevos = data.clients.filter(
    (c) => c.startDate && c.startDate >= from && c.startDate <= to
  );
  const bajas = data.clients.filter(
    (c) => c.endDate && c.endDate >= from && c.endDate <= to
  );
  const usd = [...pays, ...exps, ...camps].some((x) => x.currency === "USD");

  return {
    from,
    to,
    pays,
    exps,
    camps,
    cobrado,
    gastos,
    neto: cobrado - gastos,
    spend,
    rev,
    leads,
    clients,
    cats,
    months,
    nuevos,
    bajas,
    usd,
  };
}

/* ---------- Vencimientos y Semáforo de 3 niveles ---------- */

export type DueTrafficLight = "al_dia" | "proximo" | "vencido";

export interface DueAlertInfo {
  trafficLight: DueTrafficLight;
  dueDate: string | null;
  daysUntilDue: number | null;
  statusLabel: string;
}

export const TRAFFIC_LIGHT_CLASS: Record<DueTrafficLight, string> = {
  al_dia: "p-ok",
  proximo: "p-parcial",
  vencido: "p-pend",
};

const TRAFFIC_ORDER: Record<DueTrafficLight, number> = {
  vencido: 0,
  proximo: 1,
  al_dia: 2,
};

const CLIENT_STATUS_ORDER: Record<ClientStatus, number> = {
  nuevo: 0,
  activo: 1,
  pausado: 2,
  saliente: 3,
};

function daysInCalendarMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Parsea `YYYY-MM-DD` validando rango calendario real sin usar `new Date(iso)`. */
export function parseCalendarDate(
  isoDate: string
): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12) return null;
  const maxDay = daysInCalendarMonth(y, m);
  if (d < 1 || d > maxDay) return null;
  return { y, m, d };
}

/** Días calendario entre `fromIso` y `toIso` (`> 0` futuro, `0` hoy, `< 0` pasado). */
export function diffCalendarDays(fromIso: string, toIso: string): number {
  const from = parseCalendarDate(fromIso);
  const to = parseCalendarDate(toIso);
  if (!from || !to) return 0;
  const fromUtc = Date.UTC(from.y, from.m - 1, from.d);
  const toUtc = Date.UTC(to.y, to.m - 1, to.d);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function resolveDueDateForMonth(
  client: ClientRecord,
  ym: string,
  st: ClientMonthStatus,
  usdRate = 1500
): string | null {
  if (st.exp <= 0 || st.k === "ok" || st.pend <= 0) return null;
  const ymMatch = /^(\d{4})-(\d{2})$/.exec(ym.trim());
  if (!ymMatch) return null;
  const y = Number(ymMatch[1]);
  const m = Number(ymMatch[2]);
  if (m < 1 || m > 12) return null;

  const dim = daysInCalendarMonth(y, m);
  const cycle = st.e.t?.cycle ?? "mensual";

  if (cycle === "mensual") {
    const rawDay = Math.trunc(num(client.payDay));
    if (client.payDay === "" || client.payDay == null || rawDay < 1) return null;
    const day = Math.min(rawDay, dim);
    return `${ym}-${pad2(day)}`;
  }

  if (cycle === "quincenal") {
    const rawDay = Math.trunc(num(client.payDay));
    if (client.payDay === "" || client.payDay == null || rawDay < 1) return null;
    const d1 = ((rawDay - 1) % 15) + 1;
    const d2 = Math.min(d1 + 15, dim);
    const day = st.col >= st.exp / 2 - 1 ? d2 : d1;
    return `${ym}-${pad2(day)}`;
  }

  if (cycle === "semanal") {
    if (client.payWeekday === "" || client.payWeekday == null) return null;
    const weekday = Number(client.payWeekday);
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return null;

    const occurrences: number[] = [];
    for (let d = 1; d <= dim; d += 1) {
      if (new Date(Date.UTC(y, m - 1, d)).getUTCDay() === weekday) {
        occurrences.push(d);
      }
    }
    if (!occurrences.length) return null;

    const installment = toARS(st.e.t?.fee ?? 0, st.e.cur, usdRate);
    const idx =
      installment > 0
        ? Math.min(Math.floor((st.col + 1) / installment), occurrences.length - 1)
        : 0;
    return `${ym}-${pad2(occurrences[idx])}`;
  }

  return null;
}

export function getClientDueAlert(
  client: ClientRecord,
  ym: string,
  payments: PaymentRecord[],
  usdRate = 1500,
  today = todayStr()
): DueAlertInfo {
  const st = stOf(client, ym, payments, usdRate, today);
  return computeDueAlertFromStatus(client, ym, st, usdRate, today);
}

export function computeDueAlertFromStatus(
  client: ClientRecord,
  ym: string,
  st: ClientMonthStatus,
  usdRate = 1500,
  today = todayStr()
): DueAlertInfo {
  const dueDate = resolveDueDateForMonth(client, ym, st, usdRate);
  const daysUntilDue = dueDate ? diffCalendarDays(today, dueDate) : null;
  const currentYm = today.slice(0, 7);

  if (st.pend <= 0 || st.exp <= 0 || st.k === "ok") {
    return {
      trafficLight: "al_dia",
      dueDate: null,
      daysUntilDue: null,
      statusLabel: "Al día",
    };
  }

  if ((dueDate !== null && daysUntilDue !== null && daysUntilDue < 0) || ym < currentYm) {
    const overdue = daysUntilDue !== null && daysUntilDue < 0 ? Math.abs(daysUntilDue) : 0;
    const statusLabel =
      overdue === 0
        ? "Vencido"
        : overdue === 1
          ? "Vencido (1 día)"
          : `Vencido (${overdue} días)`;
    return {
      trafficLight: "vencido",
      dueDate,
      daysUntilDue,
      statusLabel,
    };
  }

  if (dueDate !== null && daysUntilDue !== null && daysUntilDue >= 0 && daysUntilDue <= 5) {
    const statusLabel =
      daysUntilDue === 0
        ? "Vence hoy"
        : daysUntilDue === 1
          ? "Vence en 1 día"
          : `Vence en ${daysUntilDue} días`;
    return {
      trafficLight: "proximo",
      dueDate,
      daysUntilDue,
      statusLabel,
    };
  }

  return {
    trafficLight: "al_dia",
    dueDate,
    daysUntilDue,
    statusLabel: "Al día",
  };
}

export function urgencyCompare(
  a: { alert: DueAlertInfo; status?: ClientStatus; name?: string },
  b: { alert: DueAlertInfo; status?: ClientStatus; name?: string }
): number {
  const tierDiff =
    TRAFFIC_ORDER[a.alert.trafficLight] - TRAFFIC_ORDER[b.alert.trafficLight];
  if (tierDiff !== 0) return tierDiff;

  if (
    a.alert.trafficLight === "vencido" ||
    a.alert.trafficLight === "proximo"
  ) {
    const da = a.alert.daysUntilDue ?? Number.POSITIVE_INFINITY;
    const db = b.alert.daysUntilDue ?? Number.POSITIVE_INFINITY;
    if (da !== db) return da - db;
  }

  if (a.status && b.status) {
    const statusDiff =
      (CLIENT_STATUS_ORDER[a.status] ?? 1) - (CLIENT_STATUS_ORDER[b.status] ?? 1);
    if (statusDiff !== 0) return statusDiff;
  }

  return (a.name ?? "").localeCompare(b.name ?? "", "es");
}
