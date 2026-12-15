import { getAdminDb } from "@/lib/firebase-admin";
import { settingsSchema, type FxMode, type SettingsData } from "@/lib/schemas/domain";
import { dolarApiQuoteSchema } from "@/lib/schemas/fx";
import type { FxQuoteResponse } from "@/types/fx";

const DOLARAPI_BNA_URL = "https://dolarapi.com/v1/dolares/oficial";
const CACHE_TTL_MS = 15 * 60 * 1000;
const EXTERNAL_TIMEOUT_MS = 5000;
const DEFAULT_USD_RATE = 1500;

interface FxMemoryCache {
  rate: number;
  updatedAt: string;
  fetchedAtMs: number;
}

let memoryCache: FxMemoryCache | null = null;

async function readSettingsDoc(): Promise<SettingsData | null> {
  try {
    const snap = await getAdminDb().collection("settings").doc("main").get();
    if (!snap.exists) return null;
    const parsed = settingsSchema.safeParse(snap.data());
    return parsed.success ? parsed.data : null;
  } catch (err) {
    console.warn("[fx/bna] Failed to read settings/main:", err);
    return null;
  }
}

async function fetchDolarApiBnaVenta(): Promise<number> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EXTERNAL_TIMEOUT_MS);

  try {
    const response = await fetch(DOLARAPI_BNA_URL, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`dolarapi HTTP ${response.status}`);
    }

    const json: unknown = await response.json();
    const parsed = dolarApiQuoteSchema.safeParse(json);
    if (!parsed.success) {
      throw new Error("Invalid dolarapi payload");
    }

    return parsed.data.venta;
  } finally {
    clearTimeout(timer);
  }
}

export async function getBnaVentaQuote(
  options: { forceRefresh?: boolean } = {}
): Promise<FxQuoteResponse> {
  const { forceRefresh = false } = options;
  const settings = await readSettingsDoc();

  if (settings?.fxMode === "manual" && settings.usdRate > 0) {
    return {
      ok: true,
      rate: settings.usdRate,
      source: "manual_override",
      sourceLabel: "Contingencia manual",
      updatedAt: settings.fxUpdatedAt || new Date().toISOString(),
      isFallback: false,
      isManualOverride: true,
    };
  }

  if (
    !forceRefresh &&
    memoryCache &&
    Date.now() - memoryCache.fetchedAtMs < CACHE_TTL_MS
  ) {
    return {
      ok: true,
      rate: memoryCache.rate,
      source: "bna_dolarapi",
      sourceLabel: "Dólar BNA Venta",
      updatedAt: memoryCache.updatedAt,
      isFallback: false,
      isManualOverride: false,
    };
  }

  try {
    const rate = await fetchDolarApiBnaVenta();
    const now = new Date().toISOString();
    memoryCache = { rate, updatedAt: now, fetchedAtMs: Date.now() };

    await getAdminDb()
      .collection("settings")
      .doc("main")
      .set(
        {
          usdRate: rate,
          fxMode: "auto_bna",
          fxUpdatedAt: now,
        },
        { merge: true }
      )
      .catch((err) => {
        console.warn("[fx/bna] Best-effort settings/main sync failed:", err);
      });

    return {
      ok: true,
      rate,
      source: "bna_dolarapi",
      sourceLabel: "Dólar BNA Venta",
      updatedAt: now,
      isFallback: false,
      isManualOverride: false,
    };
  } catch (err) {
    console.warn("[fx/bna] External quote fetch failed, using fallback:", err);

    if (memoryCache) {
      return {
        ok: true,
        rate: memoryCache.rate,
        source: "bna_dolarapi",
        sourceLabel: "Dólar BNA Venta (respaldo)",
        updatedAt: memoryCache.updatedAt,
        isFallback: true,
        isManualOverride: false,
      };
    }

    if (settings && settings.usdRate > 0) {
      return {
        ok: true,
        rate: settings.usdRate,
        source: "firestore_fallback",
        sourceLabel: "Respaldo Firestore",
        updatedAt: settings.fxUpdatedAt || new Date().toISOString(),
        isFallback: true,
        isManualOverride: false,
      };
    }

    return {
      ok: true,
      rate: DEFAULT_USD_RATE,
      source: "default_fallback",
      sourceLabel: "Valor por defecto",
      updatedAt: new Date().toISOString(),
      isFallback: true,
      isManualOverride: false,
    };
  }
}

export async function updateFxSettings(input: {
  fxMode: FxMode;
  usdRate?: number;
  actorId: string;
}): Promise<FxQuoteResponse> {
  const now = new Date().toISOString();
  const settingsRef = getAdminDb().collection("settings").doc("main");

  if (input.fxMode === "manual") {
    const manualRate = input.usdRate as number;
    await settingsRef.set(
      {
        usdRate: manualRate,
        fxMode: "manual",
        fxUpdatedAt: now,
        fxUpdatedBy: input.actorId,
      },
      { merge: true }
    );

    return {
      ok: true,
      rate: manualRate,
      source: "manual_override",
      sourceLabel: "Contingencia manual",
      updatedAt: now,
      isFallback: false,
      isManualOverride: true,
    };
  }

  memoryCache = null;
  await settingsRef.set(
    {
      fxMode: "auto_bna",
      fxUpdatedAt: now,
      fxUpdatedBy: input.actorId,
    },
    { merge: true }
  );

  return getBnaVentaQuote({ forceRefresh: true });
}
