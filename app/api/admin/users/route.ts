import { NextResponse } from "next/server";
import { sendUserWelcomeEmail } from "@/lib/email/resend";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { AssignmentError, replaceUserAssignments } from "@/lib/rbac/assignments";
import { createAdminUserSchema } from "@/lib/schemas/auth";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";
import type { Piso11CustomClaims, UserProfileRecord } from "@/types/auth";

export async function GET(request: Request) {
  try {
    await requireSuperAdminUser(request);

    const snapshot = await getAdminDb()
      .collection("users")
      .orderBy("createdAt", "desc")
      .get();

    const users = snapshot.docs.map((doc) => doc.data() as UserProfileRecord);
    return NextResponse.json({ ok: true, users });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireSuperAdminUser(request);

    const body = await request.json().catch(() => null);
    const parsed = createAdminUserSchema.safeParse(body);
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

    const { name, email, password, role, isActive, assignedClientIds } =
      parsed.data;
    const adminAuth = getAdminAuth();
    let createdUid: string | null = null;

    try {
      const userRecord = await adminAuth.createUser({
        email,
        password,
        displayName: name,
        disabled: !isActive,
      });
      createdUid = userRecord.uid;

      const claims: Piso11CustomClaims = { role, isActive };
      await adminAuth.setCustomUserClaims(userRecord.uid, claims);

      const now = new Date().toISOString();
      const profile: UserProfileRecord = {
        userId: userRecord.uid,
        uid: userRecord.uid,
        name,
        email,
        role,
        isActive,
        assignedClientIds,
        createdAt: now,
        updatedAt: now,
      };

      // Profile + clientAssignments + clients.assignedUserIds in one atomic plan.
      const finalIds = await replaceUserAssignments(
        userRecord.uid,
        assignedClientIds,
        { actorId: actor.userId, profile }
      );

      const emailResult = await sendUserWelcomeEmail({
        name,
        email,
        role,
      }).catch((emailErr: unknown) => ({
        emailSent: false,
        emailWarning:
          emailErr instanceof Error
            ? emailErr.message
            : "No se pudo enviar el correo de bienvenida.",
      }));

      return NextResponse.json(
        {
          ok: true,
          user: { ...profile, assignedClientIds: finalIds },
          ...emailResult,
        },
        { status: 201 }
      );
    } catch (err: unknown) {
      if (createdUid) {
        await adminAuth.deleteUser(createdUid).catch(() => undefined);
      }

      if (err instanceof AssignmentError) {
        return NextResponse.json(
          { ok: false, error: err.message },
          { status: err.status }
        );
      }

      const firebaseCode =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: unknown }).code)
          : "";

      if (firebaseCode === "auth/email-already-exists") {
        return NextResponse.json(
          {
            ok: false,
            error: "Ya existe un usuario registrado con ese email.",
            code: firebaseCode,
          },
          { status: 409 }
        );
      }

      throw err;
    }
  } catch (error) {
    return handleServerAuthError(error);
  }
}

