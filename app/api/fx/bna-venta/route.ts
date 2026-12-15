import { connection, NextResponse } from "next/server";
import { getBnaVentaQuote, updateFxSettings } from "@/lib/fx/bna";
import { updateFxSettingsSchema } from "@/lib/schemas/fx";
import {
  handleServerAuthError,
  requireAuthenticatedUser,
  requireSuperAdminUser,
} from "@/lib/server-auth";

export async function GET(request: Request) {
  await connection();
  try {
    await requireAuthenticatedUser(request);
    const refresh = new URL(request.url).searchParams.get("refresh") === "1";
    const quote = await getBnaVentaQuote({ forceRefresh: refresh });
    return NextResponse.json(quote);
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const actor = await requireSuperAdminUser(request);

    const body = await request.json().catch(() => null);
    const parsed = updateFxSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const quote = await updateFxSettings({
      fxMode: parsed.data.fxMode,
      usdRate: parsed.data.usdRate,
      actorId: actor.userId,
    });

    return NextResponse.json(quote);
  } catch (error) {
    return handleServerAuthError(error);
  }
}
