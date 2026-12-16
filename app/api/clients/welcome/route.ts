import { NextResponse } from "next/server";
import { z } from "zod";
import { sendClientWelcomeEmail } from "@/lib/email/resend";
import { isSendableEmail } from "@/lib/email/validation";
import { handleServerAuthError, requireModuleAccess } from "@/lib/server-auth";

const clientWelcomePayloadSchema = z.object({
  clientId: z
    .string()
    .trim()
    .min(1, "El identificador del cliente es obligatorio.")
    .max(128, "El identificador del cliente es demasiado largo."),
  name: z
    .string()
    .trim()
    .min(1, "El nombre del cliente es obligatorio.")
    .max(160, "El nombre del cliente no puede superar los 160 caracteres."),
  email: z.string().trim().max(320).optional().nullable(),
  contact: z.string().trim().max(160).optional(),
  planName: z.string().trim().max(160).optional(),
});

export async function POST(request: Request) {
  try {
    await requireModuleAccess(request, "clientes", "edit");

    const body = await request.json().catch(() => null);
    const parsed = clientWelcomePayloadSchema.safeParse(body);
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

    const { name, email, contact, planName } = parsed.data;
    if (!isSendableEmail(email)) {
      return NextResponse.json({
        ok: true,
        emailSent: false,
        emailSkipped: true,
      });
    }

    const emailResult = await sendClientWelcomeEmail({
      name,
      email,
      contact,
      planName,
    });

    return NextResponse.json({
      ok: true,
      ...emailResult,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
