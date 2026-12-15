import {
  FieldValue,
  type DocumentReference,
  type WriteBatch,
} from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { assignmentDocId } from "@/lib/rbac/defaults";
import { USER_ROLES, type UserProfileRecord, type UserRole } from "@/types/auth";
import type { ClientAssignmentRecord } from "@/types/rbac";

/** Firestore allows 500 ops per batch; keep headroom. */
const MAX_OPS_PER_BATCH = 450;

export class AssignmentError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AssignmentError";
    this.status = status;
  }
}

type WriteOp = (batch: WriteBatch) => void;

function unique(ids: string[]): string[] {
  return Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean)));
}

/**
 * Commits ops in deterministic order. A single batch (atomic) when the plan
 * fits; otherwise sequential batches. Every op is idempotent (set / delete /
 * arrayUnion / arrayRemove), so a failed run can simply be retried.
 */
async function commitOps(ops: WriteOp[]): Promise<void> {
  const db = getAdminDb();
  for (let i = 0; i < ops.length; i += MAX_OPS_PER_BATCH) {
    const batch = db.batch();
    for (const op of ops.slice(i, i + MAX_OPS_PER_BATCH)) op(batch);
    await batch.commit();
  }
}

async function assertClientsExist(clientIds: string[]): Promise<void> {
  if (clientIds.length === 0) return;
  const db = getAdminDb();
  const refs = clientIds.map((id) => db.collection("clients").doc(id));
  const snaps = await db.getAll(...refs);
  const missing = snaps.filter((s) => !s.exists).map((s) => s.id);
  if (missing.length > 0) {
    throw new AssignmentError(
      `Clients not found: ${missing.join(", ")}`,
      404
    );
  }
}

async function assertUsersExist(
  userIds: string[]
): Promise<Map<string, UserRole>> {
  const roles = new Map<string, UserRole>();
  if (userIds.length === 0) return roles;
  const db = getAdminDb();
  const refs = userIds.map((id) => db.collection("users").doc(id));
  const snaps = await db.getAll(...refs);
  const missing: string[] = [];
  for (const s of snaps) {
    if (!s.exists) {
      missing.push(s.id);
      continue;
    }
    const role = (s.data() as Partial<UserProfileRecord>).role;
    if (role && (USER_ROLES as readonly string[]).includes(role)) {
      roles.set(s.id, role);
    } else {
      missing.push(s.id);
    }
  }
  if (missing.length > 0) {
    throw new AssignmentError(`Users not found: ${missing.join(", ")}`, 404);
  }
  return roles;
}

export interface ReplaceUserAssignmentsOptions {
  actorId: string;
  /**
   * When provided, the user profile doc is written in the same batch
   * (used by POST /api/admin/users). `assignedClientIds` is overridden.
   */
  profile?: UserProfileRecord;
  /** Role used for assignment docs when the user doc does not exist yet. */
  role?: UserRole;
}

/** Replaces the full set of clients assigned to one user. */
export async function replaceUserAssignments(
  userId: string,
  rawClientIds: string[],
  options: ReplaceUserAssignmentsOptions
): Promise<string[]> {
  const db = getAdminDb();
  const clientIds = unique(rawClientIds).sort();

  let role: UserRole;
  if (options.profile) {
    role = options.profile.role;
  } else {
    const roles = await assertUsersExist([userId]);
    role = roles.get(userId) as UserRole;
  }
  await assertClientsExist(clientIds);

  const existingSnap = await db
    .collection("clientAssignments")
    .where("userId", "==", userId)
    .get();
  const existing = new Map<string, ClientAssignmentRecord>();
  for (const d of existingSnap.docs) {
    const data = d.data() as ClientAssignmentRecord;
    existing.set(data.clientId, data);
  }

  const next = new Set(clientIds);
  const toRemove = Array.from(existing.keys())
    .filter((id) => !next.has(id))
    .sort();
  const toAdd = clientIds.filter((id) => !existing.has(id));
  const toRoleSync = clientIds.filter(
    (id) => existing.has(id) && existing.get(id)?.role !== role
  );

  const now = new Date().toISOString();
  const ops: WriteOp[] = [];

  // Profile / users doc first, so the user doc and assignments commit together.
  const userRef = db.collection("users").doc(userId);
  if (options.profile) {
    const profile = { ...options.profile, assignedClientIds: clientIds };
    ops.push((b) => b.set(userRef, profile));
  } else {
    ops.push((b) =>
      b.set(
        userRef,
        { assignedClientIds: clientIds, updatedAt: now },
        { merge: true }
      )
    );
  }

  for (const clientId of toAdd) {
    const record: ClientAssignmentRecord = {
      id: assignmentDocId(userId, clientId),
      userId,
      clientId,
      role,
      createdAt: now,
      createdBy: options.actorId,
    };
    ops.push((b) =>
      b.set(db.collection("clientAssignments").doc(record.id), record)
    );
    ops.push((b) =>
      b.set(
        db.collection("clients").doc(clientId),
        { assignedUserIds: FieldValue.arrayUnion(userId) },
        { merge: true }
      )
    );
  }

  for (const clientId of toRoleSync) {
    ops.push((b) =>
      b.set(
        db.collection("clientAssignments").doc(assignmentDocId(userId, clientId)),
        { role },
        { merge: true }
      )
    );
  }

  // Heal inverse index for kept pairs (idempotent arrayUnion).
  for (const clientId of clientIds) {
    if (toAdd.includes(clientId)) continue;
    ops.push((b) =>
      b.set(
        db.collection("clients").doc(clientId),
        { assignedUserIds: FieldValue.arrayUnion(userId) },
        { merge: true }
      )
    );
  }

  for (const clientId of toRemove) {
    ops.push((b) =>
      b.delete(
        db.collection("clientAssignments").doc(assignmentDocId(userId, clientId))
      )
    );
    const clientRef: DocumentReference = db.collection("clients").doc(clientId);
    // The client may have been deleted already; arrayRemove via set+merge is safe.
    ops.push((b) =>
      b.set(
        clientRef,
        { assignedUserIds: FieldValue.arrayRemove(userId) },
        { merge: true }
      )
    );
  }

  await commitOps(ops);
  return clientIds;
}

/** Replaces the full set of users assigned to one client. */
export async function replaceClientAssignments(
  clientId: string,
  rawUserIds: string[],
  options: { actorId: string }
): Promise<string[]> {
  const db = getAdminDb();
  const userIds = unique(rawUserIds).sort();

  await assertClientsExist([clientId]);
  const roles = await assertUsersExist(userIds);

  const existingSnap = await db
    .collection("clientAssignments")
    .where("clientId", "==", clientId)
    .get();
  const existing = new Set<string>();
  for (const d of existingSnap.docs) {
    existing.add((d.data() as ClientAssignmentRecord).userId);
  }

  const next = new Set(userIds);
  const toRemove = Array.from(existing)
    .filter((id) => !next.has(id))
    .sort();
  const toAdd = userIds.filter((id) => !existing.has(id));

  const now = new Date().toISOString();
  const ops: WriteOp[] = [];

  ops.push((b) =>
    b.set(
      db.collection("clients").doc(clientId),
      { assignedUserIds: userIds },
      { merge: true }
    )
  );

  for (const userId of toAdd) {
    const record: ClientAssignmentRecord = {
      id: assignmentDocId(userId, clientId),
      userId,
      clientId,
      role: roles.get(userId) as UserRole,
      createdAt: now,
      createdBy: options.actorId,
    };
    ops.push((b) =>
      b.set(db.collection("clientAssignments").doc(record.id), record)
    );
  }

  // arrayUnion keeps users.assignedClientIds deduplicated and idempotent.
  for (const userId of userIds) {
    ops.push((b) =>
      b.set(
        db.collection("users").doc(userId),
        { assignedClientIds: FieldValue.arrayUnion(clientId), updatedAt: now },
        { merge: true }
      )
    );
  }

  for (const userId of toRemove) {
    ops.push((b) =>
      b.delete(
        db.collection("clientAssignments").doc(assignmentDocId(userId, clientId))
      )
    );
    ops.push((b) =>
      b.set(
        db.collection("users").doc(userId),
        {
          assignedClientIds: FieldValue.arrayRemove(clientId),
          updatedAt: now,
        },
        { merge: true }
      )
    );
  }

  await commitOps(ops);
  return userIds;
}

export async function listAssignments(filter: {
  userId?: string;
  clientId?: string;
}): Promise<ClientAssignmentRecord[]> {
  const col = getAdminDb().collection("clientAssignments");
  let query: FirebaseFirestore.Query = col;
  if (filter.userId) query = query.where("userId", "==", filter.userId);
  if (filter.clientId) query = query.where("clientId", "==", filter.clientId);
  const snap = await query.get();
  return snap.docs
    .map((d) => d.data() as ClientAssignmentRecord)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export async function hasAssignment(
  userId: string,
  clientId: string
): Promise<boolean> {
  const snap = await getAdminDb()
    .collection("clientAssignments")
    .doc(assignmentDocId(userId, clientId))
    .get();
  return snap.exists;
}
