import { getAdminDb } from "@/lib/firebase-admin";
import {
  DEFAULT_ROLE_PERMISSIONS,
  listDefaultPermissionEntries,
  permissionDocId,
} from "@/lib/rbac/defaults";
import { USER_ROLES, type UserRole } from "@/types/auth";
import {
  MODULE_KEYS,
  type ModuleAccess,
  type ModuleKey,
  type PermissionMap,
  type RolePermissionRecord,
} from "@/types/rbac";

const CACHE_TTL_MS = 30_000;

let cache: { at: number; byRole: Map<UserRole, PermissionMap> } | null = null;

export function invalidatePermissionsCache(): void {
  cache = null;
}

function normalizeAccess(canView: unknown, canEdit: unknown): ModuleAccess {
  const edit = canEdit === true;
  return { canView: edit ? true : canView === true, canEdit: edit };
}

/** Effective permission map per role: stored docs override defaults. */
async function loadAllPermissionMaps(): Promise<Map<UserRole, PermissionMap>> {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) {
    return cache.byRole;
  }

  const snap = await getAdminDb().collection("rolePermissions").get();
  const byRole = new Map<UserRole, PermissionMap>();
  for (const role of USER_ROLES) {
    const map = {} as PermissionMap;
    for (const key of MODULE_KEYS) {
      map[key] = { ...DEFAULT_ROLE_PERMISSIONS[role][key] };
    }
    byRole.set(role, map);
  }

  for (const docSnap of snap.docs) {
    const data = docSnap.data() as Partial<RolePermissionRecord>;
    if (
      !data.role ||
      !data.moduleKey ||
      !(USER_ROLES as readonly string[]).includes(data.role) ||
      !(MODULE_KEYS as readonly string[]).includes(data.moduleKey)
    ) {
      continue;
    }
    const map = byRole.get(data.role);
    if (map) {
      map[data.moduleKey] = normalizeAccess(data.canView, data.canEdit);
    }
  }

  // SUPERADMIN can never lose access, regardless of stored data.
  const superMap = byRole.get("SUPERADMIN");
  if (superMap) {
    for (const key of MODULE_KEYS) {
      superMap[key] = { canView: true, canEdit: true };
    }
  }

  cache = { at: Date.now(), byRole };
  return byRole;
}

export async function getPermissionMapForRole(
  role: UserRole
): Promise<PermissionMap> {
  const all = await loadAllPermissionMaps();
  return all.get(role) ?? DEFAULT_ROLE_PERMISSIONS[role];
}

/** Lists stored records, seeding any missing doc with defaults. */
export async function listRolePermissions(
  updatedBy: string
): Promise<RolePermissionRecord[]> {
  const db = getAdminDb();
  const snap = await db.collection("rolePermissions").get();
  const existing = new Map<string, RolePermissionRecord>();
  for (const d of snap.docs) {
    existing.set(d.id, d.data() as RolePermissionRecord);
  }

  const now = new Date().toISOString();
  const missing = listDefaultPermissionEntries().filter(
    (e) => !existing.has(permissionDocId(e.role, e.moduleKey))
  );

  if (missing.length > 0) {
    const batch = db.batch();
    for (const e of missing) {
      const id = permissionDocId(e.role, e.moduleKey);
      const record: RolePermissionRecord = {
        id,
        role: e.role,
        moduleKey: e.moduleKey,
        canView: e.access.canView,
        canEdit: e.access.canEdit,
        updatedAt: now,
        updatedBy,
      };
      batch.set(db.collection("rolePermissions").doc(id), record);
      existing.set(id, record);
    }
    await batch.commit();
    invalidatePermissionsCache();
  }

  return Array.from(existing.values()).sort((a, b) =>
    a.id.localeCompare(b.id)
  );
}

export async function applyRolePermissionUpdates(
  updates: Array<{
    role: UserRole;
    moduleKey: ModuleKey;
    canView: boolean;
    canEdit: boolean;
  }>,
  updatedBy: string
): Promise<void> {
  const db = getAdminDb();
  const now = new Date().toISOString();
  // Last write wins for duplicated pairs; max 200 ops per request (< 500).
  const unique = new Map<string, (typeof updates)[number]>();
  for (const u of updates) unique.set(permissionDocId(u.role, u.moduleKey), u);

  const batch = db.batch();
  for (const [id, u] of unique) {
    const record: RolePermissionRecord = {
      id,
      role: u.role,
      moduleKey: u.moduleKey,
      canView: u.canEdit ? true : u.canView,
      canEdit: u.canEdit,
      updatedAt: now,
      updatedBy,
    };
    batch.set(db.collection("rolePermissions").doc(id), record);
  }
  await batch.commit();
  invalidatePermissionsCache();
}
