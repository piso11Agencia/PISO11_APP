import { NextResponse } from "next/server";
import { runProviderConnectionTest } from "@/lib/ai/providers";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ providerId: string }> }
) {
  try {
    await requireSuperAdminUser(request);

    const { providerId } = await context.params;
    const cleanId = providerId?.trim();
    if (!cleanId) {
      return NextResponse.json(
        { ok: false, error: "ID de proveedor inválido." },
        { status: 400 }
      );
    }

    const provider = await runProviderConnectionTest(cleanId);
    return NextResponse.json({
      ok: true,
      provider,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
