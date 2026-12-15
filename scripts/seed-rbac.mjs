/**
 * Idempotent RBAC seed / migration.
 *
 *   pnpm seed:rbac -- --dry-run        # print the plan, write nothing
 *   pnpm seed:rbac                     # apply
 *   pnpm seed:rbac -- --force-reset    # also reset rolePermissions to defaults
 *
 * Steps:
 *  1. Migrate legacy roles (ADMIN -> SUPERADMIN, COLLABORATOR -> COLABORADOR)
 *     in Auth custom claims and users/{uid}; ensure users.userId === uid.
 *  2. Seed missing rolePermissions docs (never overwrites customisations unless
 *     --force-reset). SUPERADMIN is always forced to full access.
 *  3. Repair assignments: union of users.assignedClientIds,
 *     clients.assignedUserIds and clientAssignments is written back to all
 *     three places (only for existing users and clients; nothing is deleted).
 *
 * NOTE: keep DEFAULTS in sync with lib/rbac/defaults.ts (contract §4.C).
 */
import fs from "node:fs";
import path from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const ROLES = [
  "SUPERADMIN",
  "COLABORADOR",
  "COBRANZA",
  "VENTA",
  "COMMUNITY",
  "CLIENTE",
];

const MODULES = [
  "dashboard",
  "clientes",
  "marcas",
  "cobranzas",
  "gastos",
  "costos",
  "campanas",
  "calendario",
  "chats",
  "ia",
  "usuarios",
  "configuracion_roles",
];

const V = [true, false];
const E = [true, true];

const GRANTS = {
  SUPERADMIN: Object.fromEntries(MODULES.map((m) => [m, E])),
  COLABORADOR: {
    dashboard: V,
    clientes: V,
    marcas: E,
    calendario: V,
    chats: E,
  },
  COBRANZA: {
    dashboard: V,
    clientes: V,
    cobranzas: E,
    gastos: E,
    costos: E,
  },
  VENTA: {
    dashboard: V,
    clientes: E,
    marcas: V,
    campanas: V,
    calendario: V,
  },
  COMMUNITY: {
    dashboard: V,
    clientes: V,
    marcas: E,
    campanas: E,
    calendario: E,
    chats: E,
  },
  CLIENTE: {
    dashboard: V,
    clientes: V,
    marcas: V,
    chats: E,
  },
};

const LEGACY_ROLE_MAP = { ADMIN: "SUPERADMIN", COLLABORATOR: "COLABORADOR" };
const MAX_OPS_PER_BATCH = 450;

function loadEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = raw.indexOf("=");
    if (eq <= 0) continue;
    const key = raw.slice(0, eq).trim();
    let value = raw.slice(eq + 1).trim();
    const quote = value.startsWith('"') || value.startsWith("'") ? value[0] : null;
    if (quote) {
      value = value.slice(1);
      while (!value.endsWith(quote) && i + 1 < lines.length) {
        i += 1;
        value += `\n${lines[i]}`;
      }
      if (value.endsWith(quote)) value = value.slice(0, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

async function commitInChunks(db, ops, dryRun) {
  if (dryRun || ops.length === 0) return;
  for (let i = 0; i < ops.length; i += MAX_OPS_PER_BATCH) {
    const batch = db.batch();
    for (const op of ops.slice(i, i + MAX_OPS_PER_BATCH)) op(batch);
    await batch.commit();
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const forceReset = args.has("--force-reset");

  loadEnvLocal(path.join(process.cwd(), ".env.local"));

  const projectId =
    process.env.FIREBASE_ADMIN_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = (process.env.FIREBASE_ADMIN_PRIVATE_KEY || "").replace(
    /\\n/g,
    "\n"
  );
  if (!projectId || !clientEmail || !privateKey) {
    console.error(
      "Missing FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL or FIREBASE_ADMIN_PRIVATE_KEY in .env.local."
    );
    process.exit(1);
  }

  if (getApps().length === 0) {
    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  }
  const auth = getAuth();
  const db = getFirestore();
  const now = new Date().toISOString();
  const tag = dryRun ? "[dry-run] " : "";
  const ops = [];

  // 1. Users: legacy role migration + userId.
  const usersSnap = await db.collection("users").get();
  const users = new Map();
  let migratedRoles = 0;
  for (const d of usersSnap.docs) {
    const data = d.data();
    const mapped = LEGACY_ROLE_MAP[data.role];
    let role = data.role;
    if (mapped) {
      role = mapped;
      migratedRoles += 1;
      console.log(`${tag}users/${d.id}: role ${data.role} -> ${mapped}`);
      if (!dryRun) {
        await auth.setCustomUserClaims(d.id, {
          role: mapped,
          isActive: data.isActive === true,
        });
      }
    }
    users.set(d.id, {
      role,
      assigned: new Set(
        Array.isArray(data.assignedClientIds) ? data.assignedClientIds : []
      ),
    });
    const patch = {};
    if (mapped) patch.role = mapped;
    if (data.userId !== d.id) patch.userId = d.id;
    if (data.uid !== d.id) patch.uid = d.id;
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = now;
      ops.push((b) => b.set(d.ref, patch, { merge: true }));
    }
  }

  // 2. rolePermissions seed.
  const permSnap = await db.collection("rolePermissions").get();
  const existingPerms = new Set(permSnap.docs.map((d) => d.id));
  let seeded = 0;
  for (const role of ROLES) {
    for (const moduleKey of MODULES) {
      const id = `${role}__${moduleKey}`;
      const forceSuper = role === "SUPERADMIN";
      if (existingPerms.has(id) && !forceReset && !forceSuper) continue;
      const [canView, canEdit] = GRANTS[role][moduleKey] ?? [false, false];
      if (existingPerms.has(id) && forceSuper && !forceReset) {
        // Only rewrite if a stored SUPERADMIN doc lost access.
        const stored = permSnap.docs.find((d) => d.id === id)?.data();
        if (stored?.canView === true && stored?.canEdit === true) continue;
      }
      seeded += 1;
      ops.push((b) =>
        b.set(db.collection("rolePermissions").doc(id), {
          id,
          role,
          moduleKey,
          canView,
          canEdit,
          updatedAt: now,
          updatedBy: "seed-rbac",
        })
      );
    }
  }
  console.log(`${tag}rolePermissions: ${seeded} docs to write.`);

  // 3. Assignments: union of the three sources, healed in all of them.
  const clientsSnap = await db.collection("clients").get();
  const clients = new Map();
  for (const d of clientsSnap.docs) {
    const data = d.data();
    clients.set(d.id, {
      assigned: new Set(
        Array.isArray(data.assignedUserIds) ? data.assignedUserIds : []
      ),
    });
  }
  const assignSnap = await db.collection("clientAssignments").get();
  const pairs = new Map();
  const addPair = (userId, clientId) => {
    if (users.has(userId) && clients.has(clientId)) {
      pairs.set(`${userId}__${clientId}`, { userId, clientId });
    } else {
      console.warn(
        `${tag}skipping orphan assignment ${userId}__${clientId} (missing user or client).`
      );
    }
  };
  for (const d of assignSnap.docs) {
    const data = d.data();
    if (data.userId && data.clientId) addPair(data.userId, data.clientId);
  }
  for (const [userId, u] of users) {
    for (const clientId of u.assigned) addPair(userId, clientId);
  }
  for (const [clientId, c] of clients) {
    for (const userId of c.assigned) addPair(userId, clientId);
  }

  const existingAssignIds = new Set(assignSnap.docs.map((d) => d.id));
  let createdAssignments = 0;
  let healedUsers = 0;
  let healedClients = 0;
  for (const [id, { userId, clientId }] of [...pairs].sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    if (!existingAssignIds.has(id)) {
      createdAssignments += 1;
      ops.push((b) =>
        b.set(db.collection("clientAssignments").doc(id), {
          id,
          userId,
          clientId,
          role: users.get(userId).role,
          createdAt: now,
          createdBy: "seed-rbac",
        })
      );
    }
    if (!users.get(userId).assigned.has(clientId)) {
      healedUsers += 1;
      ops.push((b) =>
        b.set(
          db.collection("users").doc(userId),
          { assignedClientIds: FieldValue.arrayUnion(clientId) },
          { merge: true }
        )
      );
    }
    if (!clients.get(clientId).assigned.has(userId)) {
      healedClients += 1;
      ops.push((b) =>
        b.set(
          db.collection("clients").doc(clientId),
          { assignedUserIds: FieldValue.arrayUnion(userId) },
          { merge: true }
        )
      );
    }
  }
  console.log(
    `${tag}assignments: ${createdAssignments} docs to create, ${healedUsers} users.assignedClientIds and ${healedClients} clients.assignedUserIds to heal.`
  );
  console.log(`${tag}legacy roles migrated: ${migratedRoles}.`);
  console.log(`${tag}total firestore ops: ${ops.length}.`);

  await commitInChunks(db, ops, dryRun);
  console.log(dryRun ? "Dry run complete. Nothing was written." : "Seed complete.");
  if (!dryRun && migratedRoles > 0) {
    console.log("Affected users must sign in again to refresh their claims.");
  }
}

main().catch((err) => {
  console.error("seed-rbac failed:", err?.message || err);
  process.exit(1);
});
