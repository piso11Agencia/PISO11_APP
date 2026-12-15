import { NextResponse } from "next/server";
import { MODULE_DEFINITIONS } from "@/lib/rbac/defaults";
import {
  applyRolePermissionUpdates,
  listRolePermissions,
} from "@/lib/rbac/permissions";
import { updateRolePermissionsSchema } from "@/lib/schemas/rbac";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

export async function GET(request: Request) {
  try {
    const user = await requireSuperAdminUser(request);
    const permissions = await listRolePermissions(user.userId);
    return NextResponse.json({
      ok: true,
      permissions,
      modules: MODULE_DEFINITIONS,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireSuperAdminUser(request);

    const body = await request.json().catch(() => null);
    const parsed = updateRolePermissionsSchema.safeParse(body);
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

    await applyRolePermissionUpdates(parsed.data.updates, user.userId);
    const permissions = await listRolePermissions(user.userId);
    return NextResponse.json({ ok: true, permissions });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
