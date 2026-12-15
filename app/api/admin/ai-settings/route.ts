import { NextResponse } from "next/server";
import {
  getMaskedAiSettings,
  updateAiProvidersSettings,
} from "@/lib/ai/providers";
import { aiSettingsUpdateSchema } from "@/lib/schemas/ai";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

export async function GET(request: Request) {
  try {
    await requireSuperAdminUser(request);
    const settings = await getMaskedAiSettings();
    return NextResponse.json(settings);
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireSuperAdminUser(request);

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "El cuerpo de la solicitud debe ser JSON válido." },
        { status: 400 }
      );
    }

    const parsed = aiSettingsUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos para la configuración de IA.",
        },
        { status: 400 }
      );
    }

    const settings = await updateAiProvidersSettings(parsed.data);
    return NextResponse.json(settings);
  } catch (error) {
    return handleServerAuthError(error);
  }
}
