import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { updateAdminUserSchema } from "@/lib/schemas/auth";
import { AssignmentError, replaceUserAssignments } from "@/lib/rbac/assignments";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";
import type { Piso11CustomClaims, UserProfileRecord } from "@/types/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ uid: string }> }
) {
  try {
    const actor = await requireSuperAdminUser(request);

    const { uid } = await context.params;
    const cleanUid = uid?.trim();
    if (!cleanUid) {
      return NextResponse.json(
        { ok: false, error: "UID de usuario inválido." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateAdminUserSchema.safeParse(body);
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

    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();
    const userRef = adminDb.collection("users").doc(cleanUid);
    const existingDoc = await userRef.get();

    if (!existingDoc.exists) {
      return NextResponse.json(
        { ok: false, error: "Usuario no encontrado." },
        { status: 404 }
      );
    }

    const current = existingDoc.data() as UserProfileRecord;
    const updates = parsed.data;

    const nextRole = updates.role ?? current.role;
    const nextIsActive = updates.isActive ?? current.isActive;
    const nextName = updates.name ?? current.name;
    const nextEmail = updates.email ?? current.email;

    const authUpdate: {
      displayName?: string;
      email?: string;
      password?: string;
      disabled?: boolean;
    } = {};

    if (updates.name !== undefined) authUpdate.displayName = nextName;
    if (updates.email !== undefined) authUpdate.email = nextEmail;
    if (updates.password !== undefined) authUpdate.password = updates.password;
    if (updates.isActive !== undefined) authUpdate.disabled = !nextIsActive;

    try {
      if (Object.keys(authUpdate).length > 0) {
        await adminAuth.updateUser(cleanUid, authUpdate);
      }

      if (updates.role !== undefined || updates.isActive !== undefined) {
        const claims: Piso11CustomClaims = {
          role: nextRole,
          isActive: nextIsActive,
        };
        await adminAuth.setCustomUserClaims(cleanUid, claims);

        if (updates.isActive === false) {
          await adminAuth.revokeRefreshTokens(cleanUid);
        }
      }
    } catch (err: unknown) {
      const firebaseCode =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: unknown }).code)
          : "";

      if (firebaseCode === "auth/email-already-exists") {
        return NextResponse.json(
          {
            ok: false,
            error: "Ese email ya está en uso por otro usuario.",
            code: firebaseCode,
          },
          { status: 409 }
        );
      }
      if (firebaseCode === "auth/user-not-found") {
        return NextResponse.json(
          { ok: false, error: "Usuario inexistente en Firebase Auth." },
          { status: 404 }
        );
      }
      throw err;
    }

    const updatedProfile: UserProfileRecord = {
      ...current,
      userId: cleanUid,
      uid: cleanUid,
      name: nextName,
      email: nextEmail,
      role: nextRole,
      isActive: nextIsActive,
      updatedAt: new Date().toISOString(),
    };

    await userRef.set(updatedProfile, { merge: true });

    // Assignments go through the single atomic sync service. A role change
    // keeps existing assignments but refreshes their `role` field.
    let finalAssignedClientIds = current.assignedClientIds ?? [];
    if (updates.assignedClientIds !== undefined || updates.role !== undefined) {
      try {
        finalAssignedClientIds = await replaceUserAssignments(
          cleanUid,
          updates.assignedClientIds ?? finalAssignedClientIds,
          { actorId: actor.userId }
        );
      } catch (err) {
        if (err instanceof AssignmentError) {
          return NextResponse.json(
            { ok: false, error: err.message },
            { status: err.status }
          );
        }
        throw err;
      }
    }

    return NextResponse.json({
      ok: true,
      user: { ...updatedProfile, assignedClientIds: finalAssignedClientIds },
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
