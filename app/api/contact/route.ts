import { NextRequest, NextResponse } from "next/server";
import { contactPayloadSchema } from "@/lib/schemas/domain";
import { getContactServerEnv } from "@/lib/schemas/env";

const RATE_LIMIT_WINDOW_MS = 20_000;
const recentSubmissions = new Map<string, number>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string, now: number): boolean {
  for (const [key, ts] of recentSubmissions.entries()) {
    if (now - ts >= RATE_LIMIT_WINDOW_MS) {
      recentSubmissions.delete(key);
    }
  }
  const last = recentSubmissions.get(ip);
  if (last !== undefined && now - last < RATE_LIMIT_WINDOW_MS) {
    return true;
  }
  recentSubmissions.set(ip, now);
  return false;
}

function stripHtmlTags(value: string): string {
  return value.replace(/<[^>]*>/g, "").trim();
}

export async function POST(req: NextRequest) {
  const headers = { "Cache-Control": "no-store" };

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400, headers });
  }

  if (
    typeof rawBody !== "object" ||
    rawBody === null ||
    Array.isArray(rawBody)
  ) {
    return NextResponse.json({ ok: false }, { status: 400, headers });
  }

  // Honeypot anti-bot: el campo "web" permanece oculto para personas
  const honeypot = (rawBody as Record<string, unknown>).web;
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 200, headers });
  }

  const parsed = contactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
      },
      { status: 422, headers }
    );
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip, Date.now())) {
    return NextResponse.json(
      { ok: false, error: "Esperá unos segundos antes de volver a enviar." },
      { status: 429, headers }
    );
  }

  const data = parsed.data;
  const digits = data.whatsapp.replace(/\D/g, "").replace(/^0+/, "");
  const lead = {
    nombre: stripHtmlTags(data.nombre),
    empresa: stripHtmlTags(data.empresa) || "-",
    whatsapp: stripHtmlTags(data.whatsapp),
    whatsappLink: `https://wa.me/54${digits}`,
    servicio: stripHtmlTags(data.servicio),
    perfil: stripHtmlTags(data.perfil),
    origen: stripHtmlTags(data.origen),
    utm: {
      utm_source: data.utm_source,
      utm_medium: data.utm_medium,
      utm_campaign: data.utm_campaign,
      utm_term: data.utm_term,
      utm_content: data.utm_content,
      gclid: data.gclid,
      fbclid: data.fbclid,
    },
    receivedAt: new Date().toISOString(),
  };

  const serverEnv = getContactServerEnv();

  if (serverEnv.webhookUrl) {
    try {
      const res = await fetch(serverEnv.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: serverEnv.toEmail,
          from: serverEnv.fromEmail,
          lead,
        }),
      });
      if (!res.ok) {
        return NextResponse.json({ ok: false }, { status: 500, headers });
      }
    } catch {
      return NextResponse.json({ ok: false }, { status: 500, headers });
    }
  }

  return NextResponse.json({ ok: true }, { status: 200, headers });
}
