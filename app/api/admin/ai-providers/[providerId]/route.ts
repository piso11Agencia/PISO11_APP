import { NextResponse } from "next/server";
import { deleteAiProvider, updateAiProvider } from "@/lib/ai/providers";
import { updateAiProviderSchema } from "@/lib/schemas/ai";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

export async function PATCH(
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

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "El cuerpo de la solicitud debe ser JSON válido." },
        { status: 400 }
      );
    }

    const parsed = updateAiProviderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos para actualizar el proveedor.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const provider = await updateAiProvider(cleanId, parsed.data);
    return NextResponse.json({
      ok: true,
      provider,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function DELETE(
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

    await deleteAiProvider(cleanId);
    return NextResponse.json({
      ok: true,
      deletedId: cleanId,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
