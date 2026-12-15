import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase-admin";
import { hasAssignment } from "@/lib/rbac/assignments";
import { getPermissionMapForRole } from "@/lib/rbac/permissions";
import { clientIdParamSchema } from "@/lib/schemas/brand-workspace";
import {
  USER_ROLES,
  type AuthenticatedServerUser,
  type UserProfileRecord,
  type UserRole,
} from "@/types/auth";
import type { ModuleKey, PermissionAction } from "@/types/rbac";

export class ServerAuthError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ServerAuthError";
    this.status = status;
    this.code = code;
  }
}

export function extractBearerToken(request: Request): string {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match || !match[1]) {
    throw new ServerAuthError(
      "Falta el token de autenticación (Authorization: Bearer <idToken>).",
      401,
      "auth/missing-token"
    );
  }
  return match[1].trim();
}

function isBootstrapSuperAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const raw =
    process.env.SUPER_ADMIN_EMAILS ??
    process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS ??
    "";
  const allowed = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

function normalizeRole(value: unknown): UserRole | null {
  return typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
    ? (value as UserRole)
    : null;
}

export async function requireAuthenticatedUser(
  request: Request
): Promise<AuthenticatedServerUser> {
  const token = extractBearerToken(request);

  const adminAuth = getAdminAuth();
  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(token, true);
  } catch (err: unknown) {
    const code =
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      typeof (err as { code?: unknown }).code === "string"
        ? (err as { code: string }).code
        : "";
    console.error("[server-auth] verifyIdToken failed:", err);
    throw new ServerAuthError(
      code
        ? `Token inválido o expirado (${code}). Verificá la sesión y la hora del sistema.`
        : "Token inválido o expirado. Volvé a iniciar sesión.",
      401,
      code || "auth/invalid-token"
    );
  }

  const userDoc = await getAdminDb().collection("users").doc(decoded.uid).get();
  const profile = userDoc.exists
    ? (userDoc.data() as Partial<UserProfileRecord>)
    : undefined;

  let role =
    normalizeRole(profile?.role) ?? normalizeRole(decoded.role) ?? null;

  let isActive =
    typeof profile?.isActive === "boolean"
      ? profile.isActive
      : typeof decoded.isActive === "boolean"
        ? decoded.isActive
        : false;

  if (!role && isBootstrapSuperAdminEmail(decoded.email)) {
    role = "SUPERADMIN";
    isActive = true;
  }

  if (!role) {
    throw new ServerAuthError(
      "Tu cuenta no tiene un rol asignado en el sistema.",
      403,
      "auth/missing-role"
    );
  }

  if (!isActive) {
    throw new ServerAuthError(
      "Tu usuario se encuentra deshabilitado.",
      403,
      "auth/inactive-user"
    );
  }

  const assignedClientIds = Array.isArray(profile?.assignedClientIds)
    ? profile.assignedClientIds.filter((id): id is string => typeof id === "string")
    : [];

  return {
    userId: decoded.uid,
    uid: decoded.uid,
    email: decoded.email ?? profile?.email ?? "",
    role,
    isActive,
    assignedClientIds,
  };
}

export async function requireSuperAdminUser(
  request: Request
): Promise<AuthenticatedServerUser> {
  const user = await requireAuthenticatedUser(request);
  if (user.role !== "SUPERADMIN") {
    throw new ServerAuthError(
      "Acceso denegado: se requiere rol SUPERADMIN.",
      403,
      "auth/admin-required"
    );
  }
  return user;
}

export async function requireModuleAccess(
  request: Request,
  moduleKey: ModuleKey,
  action: PermissionAction = "view"
): Promise<AuthenticatedServerUser> {
  const user = await requireAuthenticatedUser(request);
  await assertModuleAccess(user, moduleKey, action);
  return user;
}

async function assertModuleAccess(
  user: AuthenticatedServerUser,
  moduleKey: ModuleKey,
  action: PermissionAction
): Promise<void> {
  if (user.role === "SUPERADMIN") return;

  const permissions = await getPermissionMapForRole(user.role);
  const access = permissions[moduleKey];
  const allowed = action === "edit" ? access.canEdit : access.canView;
  if (!allowed) {
    throw new ServerAuthError(
      "No tenés permiso para acceder a este módulo.",
      403,
      "auth/module-forbidden"
    );
  }
}

export interface ClientAccessContext {
  user: AuthenticatedServerUser;
  clientId: string;
  clientName: string;
}

export interface ClientAccessOptions {
  moduleKey?: ModuleKey;
  action?: PermissionAction;
}

function clientForbidden(): ServerAuthError {
  return new ServerAuthError(
    "No tenés permiso para acceder a esta marca.",
    403,
    "auth/client-forbidden"
  );
}

/** Explicit per-role client scope. Exhaustive: adding a role breaks the build. */
async function assertClientScope(
  user: AuthenticatedServerUser,
  clientId: string
): Promise<void> {
  const role: UserRole = user.role;
  switch (role) {
    case "SUPERADMIN":
      return;
    case "COBRANZA":
    case "VENTA":
      // Global scope; the module check (done by the caller) gates access.
      return;
    case "COLABORADOR":
    case "COMMUNITY":
    case "CLIENTE": {
      if (user.assignedClientIds.includes(clientId)) return;
      if (await hasAssignment(user.userId, clientId)) return;
      throw clientForbidden();
    }
    default: {
      const unreachable: never = role;
      throw new ServerAuthError(
        `Rol no soportado: ${String(unreachable)}`,
        403,
        "auth/missing-role"
      );
    }
  }
}

export async function requireClientAccess(
  request: Request,
  rawClientId: string,
  options: ClientAccessOptions = {}
): Promise<ClientAccessContext> {
  const parsedId = clientIdParamSchema.safeParse(rawClientId);
  if (!parsedId.success) {
    throw new ServerAuthError(
      parsedId.error.issues[0]?.message ?? "Identificador de cliente inválido.",
      400,
      "brand/invalid-client-id"
    );
  }

  const clientId = parsedId.data;
  const user = await requireAuthenticatedUser(request);

  // Global roles with no explicit module still need the clients module.
  await assertModuleAccess(
    user,
    options.moduleKey ?? "clientes",
    options.action ?? "view"
  );
  await assertClientScope(user, clientId);

  const clientSnap = await getAdminDb().collection("clients").doc(clientId).get();
  if (!clientSnap.exists) {
    throw new ServerAuthError(
      "La marca solicitada no existe.",
      404,
      "brand/client-not-found"
    );
  }

  const clientData = clientSnap.data() as { name?: unknown } | undefined;
  const clientName =
    typeof clientData?.name === "string" && clientData.name.trim()
      ? clientData.name.trim()
      : "Cliente";

  return { user, clientId, clientName };
}

export function handleServerAuthError(error: unknown): NextResponse {
  if (error instanceof ServerAuthError) {
    return NextResponse.json(
      { ok: false, error: error.message, code: error.code },
      { status: error.status }
    );
  }

  console.error("Error inesperado en autenticación/autorización:", error);
  return NextResponse.json(
    { ok: false, error: "Error interno del servidor." },
    { status: 500 }
  );
}
