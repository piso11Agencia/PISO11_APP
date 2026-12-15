import { NextResponse } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { changePasswordSchema } from "@/lib/schemas/auth";
import {
  handleServerAuthError,
  requireAuthenticatedUser,
} from "@/lib/server-auth";

export async function POST(request: Request) {
  try {
    const user = await requireAuthenticatedUser(request);

    const body = await request.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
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

    await getAdminAuth().updateUser(user.uid, {
      password: parsed.data.newPassword,
    });

    return NextResponse.json({
      ok: true,
      message: "Contraseña actualizada correctamente.",
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
