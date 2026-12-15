import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { getBootstrapSecret } from "@/lib/schemas/env";

const bootstrapBodySchema = z.object({
  email: z
    .string()
    .trim()
    .email("Ingresá un mail válido.")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(128, "Máximo 128 caracteres.")
    .optional(),
  name: z
    .string()
    .trim()
    .min(1, "El nombre no puede estar vacío.")
    .max(120, "Máximo 120 caracteres.")
    .optional(),
});

function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getFirebaseAuthErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    return (error as { code: string }).code;
  }
  return undefined;
}

export async function POST(request: Request) {
  const expectedSecret = getBootstrapSecret();
  if (!expectedSecret) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Bootstrap deshabilitado: BOOTSTRAP_SECRET no está configurado o es inválido en el servidor.",
      },
      { status: 503 }
    );
  }

  const providedSecret = request.headers.get("x-bootstrap-secret")?.trim() ?? "";
  if (!providedSecret || !secretsMatch(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: "Acceso denegado: secreto de bootstrap inválido." },
      { status: 403 }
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

  const parsed = bootstrapBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Datos de bootstrap inválidos.",
      },
      { status: 400 }
    );
  }

  const { email, password, name } = parsed.data;

  try {
    const auth = getAdminAuth();
    const db = getAdminDb();

    let userRecord;
    let created = false;

    try {
      userRecord = await auth.getUserByEmail(email);
    } catch (err) {
      if (getFirebaseAuthErrorCode(err) !== "auth/user-not-found") {
        throw err;
      }
      if (!password) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "El usuario no existe en Firebase Auth; enviá 'password' (mínimo 6 caracteres) para crearlo.",
          },
          { status: 400 }
        );
      }
      userRecord = await auth.createUser({
        email,
        password,
        displayName: name || email.split("@")[0] || "Administrador Piso 11",
        emailVerified: true,
      });
      created = true;
    }

    await auth.setCustomUserClaims(userRecord.uid, {
      role: "SUPERADMIN",
      isActive: true,
    });

    const userRef = db.collection("users").doc(userRecord.uid);
    const existingSnap = await userRef.get();
    const existingData = existingSnap.exists ? existingSnap.data() : undefined;
    const now = new Date().toISOString();

    const profilePayload: Record<string, unknown> = {
      userId: userRecord.uid,
      uid: userRecord.uid,
      name:
        name ||
        (typeof existingData?.name === "string" ? existingData.name : "") ||
        userRecord.displayName ||
        email.split("@")[0] ||
        "Administrador Piso 11",
      email: userRecord.email ?? email,
      role: "SUPERADMIN",
      isActive: true,
      updatedAt: now,
    };

    if (!existingSnap.exists) {
      profilePayload.assignedClientIds = [];
      profilePayload.createdAt = now;
    }

    await userRef.set(profilePayload, { merge: true });

    return NextResponse.json(
      {
        ok: true,
        uid: userRecord.uid,
        email: profilePayload.email,
        role: "SUPERADMIN",
        isActive: true,
        created,
      },
      { status: created ? 201 : 200 }
    );
  } catch (error) {
    console.error("Error en POST /api/admin/bootstrap:", error);
    return NextResponse.json(
      { ok: false, error: "No se pudo completar el bootstrap del administrador." },
      { status: 500 }
    );
  }
}
