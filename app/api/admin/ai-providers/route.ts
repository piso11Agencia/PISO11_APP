import { connection, NextResponse } from "next/server";
import { createAiProvider, listAiProviders } from "@/lib/ai/providers";
import { createAiProviderSchema } from "@/lib/schemas/ai";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

export async function GET(request: Request) {
  await connection();
  try {
    await requireSuperAdminUser(request);
    const providers = await listAiProviders();
    return NextResponse.json({
      ok: true,
      providers,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function POST(request: Request) {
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

    const parsed = createAiProviderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos para crear el proveedor.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const provider = await createAiProvider(parsed.data);
    return NextResponse.json(
      {
        ok: true,
        provider,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleServerAuthError(error);
  }
}
