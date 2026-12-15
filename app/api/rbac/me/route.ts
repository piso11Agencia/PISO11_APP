import { connection, NextResponse } from "next/server";
import { getPermissionMapForRole } from "@/lib/rbac/permissions";
import {
  handleServerAuthError,
  requireAuthenticatedUser,
} from "@/lib/server-auth";

export async function GET(request: Request) {
  await connection();
  try {
    const user = await requireAuthenticatedUser(request);
    const permissions = await getPermissionMapForRole(user.role);
    return NextResponse.json({ ok: true, user, permissions });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
