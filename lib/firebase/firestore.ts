import type { User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type FirestoreError,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase/client";
import {
  backupPayloadSchema,
  campaignInputSchema,
  clientInputSchema,
  clientTermSchema,
  expenseInputSchema,
  paymentInputSchema,
  settingsSchema,
  type BackupPayload,
  type CampaignInput,
  type CampaignRecord,
  type ClientInput,
  type ClientRecord,
  type ClientTerm,
  type Cycle,
  type ExpenseInput,
  type ExpenseRecord,
  type PaymentInput,
  type PaymentRecord,
  type SettingsData,
} from "@/lib/schemas/domain";
import { DEFAULT_ROLE_PERMISSIONS } from "@/lib/rbac/defaults";
import { USER_ROLES, type UserRole } from "@/types/auth";
import {
  MODULE_KEYS,
  type ModuleKey,
  type PermissionMap,
} from "@/types/rbac";
import { z } from "zod";

export type SyncStatus = "synced" | "syncing" | "offline";

export const SYNC_STATUS_LABELS: Record<SyncStatus, string> = {
  synced: "Sincronizado",
  syncing: "Sincronizando…",
  offline: "Sin conexión: se guarda en este equipo",
};

export interface DashboardAccessProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole | null;
  isActive: boolean;
  assignedClientIds: string[];
  /** Effective permission matrix for the user's role (all false if no role). */
  permissions: PermissionMap;
}

export interface DashboardSnapshotState {
  access: DashboardAccessProfile | null;
  clients: ClientRecord[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  campaigns: CampaignRecord[];
  settings: SettingsData;
  loaded: {
    clients: boolean;
    payments: boolean;
    expenses: boolean;
    campaigns: boolean;
    settings: boolean;
  };
  pending: Record<string, boolean>;
  syncStatus: SyncStatus;
  slow: boolean;
  error: string | null;
}

export function createEmptyDashboardState(): DashboardSnapshotState {
  return {
    access: null,
    clients: [],
    payments: [],
    expenses: [],
    campaigns: [],
    settings: { usdRate: 1500, fxMode: "auto_bna" },
    loaded: {
      clients: false,
      payments: false,
      expenses: false,
      campaigns: false,
      settings: false,
    },
    pending: {},
    syncStatus:
      typeof navigator !== "undefined" && !navigator.onLine
        ? "offline"
        : "synced",
    slow: false,
    error: null,
  };
}

export function computeSyncStatus(pendingMap: Record<string, boolean>): SyncStatus {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "offline";
  }
  const hasPending = Object.values(pendingMap).some(Boolean);
  return hasPending ? "syncing" : "synced";
}

function mapFirestoreError(err: FirestoreError): string {
  if (err.code === "permission-denied") {
    return "tu mail no tiene permiso en las reglas de Firestore";
  }
  return err.code || "error";
}

function requireAuthenticatedUser(): User {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Sesión no autenticada. Iniciá sesión para continuar.");
  }
  return user;
}

function normalizeRole(value: unknown): UserRole | null {
  return typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
    ? (value as UserRole)
    : null;
}

function emptyPermissionMap(): PermissionMap {
  const map = {} as PermissionMap;
  for (const key of MODULE_KEYS) {
    map[key] = { canView: false, canEdit: false };
  }
  return map;
}

/** Stored `rolePermissions` docs override defaults; SUPERADMIN is always full. */
async function loadRolePermissionMap(role: UserRole): Promise<PermissionMap> {
  const map = {} as PermissionMap;
  for (const key of MODULE_KEYS) {
    map[key] = { ...DEFAULT_ROLE_PERMISSIONS[role][key] };
  }
  if (role === "SUPERADMIN") {
    for (const key of MODULE_KEYS) map[key] = { canView: true, canEdit: true };
    return map;
  }

  try {
    const snap = await getDocs(
      query(
        collection(getFirebaseDb(), "rolePermissions"),
        where("role", "==", role)
      )
    );
    for (const d of snap.docs) {
      const data = d.data() as Record<string, unknown>;
      const moduleKey = data.moduleKey as ModuleKey;
      if (!(MODULE_KEYS as readonly string[]).includes(moduleKey)) continue;
      const canEdit = data.canEdit === true;
      map[moduleKey] = {
        canView: canEdit ? true : data.canView === true,
        canEdit,
      };
    }
  } catch {
    // Fall back to seeded defaults when the matrix cannot be read.
  }
  return map;
}

async function fetchCampaignsForClients(
  clientIds: string[]
): Promise<CampaignRecord[]> {
  if (!clientIds.length) return [];
  const db = getFirebaseDb();
  const out: CampaignRecord[] = [];
  for (let i = 0; i < clientIds.length; i += 10) {
    const chunk = clientIds.slice(i, i + 10);
    const snap = await getDocs(
      query(collection(db, "campaigns"), where("clientId", "in", chunk))
    );
    for (const d of snap.docs) {
      out.push({ id: d.id, ...d.data() } as CampaignRecord);
    }
  }
  return out;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Resuelve el perfil RBAC del usuario leyendo `users/{uid}` y sus custom claims.
 */
function isBootstrapSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const raw = process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAILS ?? "";
  const allowed = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

function normalizeAssignedClientIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .filter((id): id is string => typeof id === "string")
        .map((id) => id.trim())
        .filter(Boolean)
    )
  );
}

export async function loadUserAccessProfile(
  user: User
): Promise<DashboardAccessProfile> {
  const db = getFirebaseDb();
  const [tokenResult, userSnap] = await Promise.all([
    user.getIdTokenResult(),
    getDoc(doc(db, "users", user.uid)).catch(() => null),
  ]);

  const data =
    userSnap && userSnap.exists()
      ? (userSnap.data() as Record<string, unknown>)
      : undefined;

  let role =
    normalizeRole(data?.role) ?? normalizeRole(tokenResult.claims.role) ?? null;

  let isActive =
    typeof data?.isActive === "boolean"
      ? data.isActive
      : typeof tokenResult.claims.isActive === "boolean"
        ? tokenResult.claims.isActive
        : false;

  if (!role && isBootstrapSuperAdminEmail(user.email)) {
    role = "SUPERADMIN";
    isActive = true;
  }

  const assignedClientIds = normalizeAssignedClientIds(data?.assignedClientIds);

  return {
    uid: user.uid,
    email:
      typeof data?.email === "string" && data.email.trim()
        ? data.email
        : user.email ?? "",
    name:
      typeof data?.name === "string" && data.name.trim()
        ? data.name
        : user.displayName ?? "",
    role,
    isActive,
    assignedClientIds,
    permissions: role ? await loadRolePermissionMap(role) : emptyPermissionMap(),
  };
}

/**
 * Carga individualmente los clientes asignados sin ejecutar `list`.
 * Propaga errores de permisos o fallo total para que la UI muestre `state.error`.
 */
export async function fetchAssignedClients(
  clientIds: string[]
): Promise<ClientRecord[]> {
  if (!clientIds.length) return [];
  const db = getFirebaseDb();
  const results = await Promise.allSettled(
    clientIds.map((clientId) => getDoc(doc(db, "clients", clientId)))
  );

  const clients: ClientRecord[] = [];
  let firstFailure: unknown = null;
  let permissionDeniedError: FirestoreError | null = null;

  for (const res of results) {
    if (res.status === "fulfilled") {
      if (res.value.exists()) {
        clients.push({
          id: res.value.id,
          ...res.value.data(),
        } as ClientRecord);
      }
      continue;
    }

    if (!firstFailure) firstFailure = res.reason;
    if (
      typeof res.reason === "object" &&
      res.reason !== null &&
      "code" in res.reason &&
      (res.reason as { code?: unknown }).code === "permission-denied"
    ) {
      permissionDeniedError = res.reason as FirestoreError;
    }
  }

  if (permissionDeniedError) {
    throw new Error(mapFirestoreError(permissionDeniedError));
  }

  if (results.length > 0 && clients.length === 0 && firstFailure) {
    const message =
      typeof firstFailure === "object" &&
      firstFailure !== null &&
      "code" in firstFailure &&
      typeof (firstFailure as { code?: unknown }).code === "string"
        ? mapFirestoreError(firstFailure as FirestoreError)
        : firstFailure instanceof Error
          ? firstFailure.message
          : "error";
    throw new Error(message);
  }

  return clients;
}

/**
 * Inicia suscripciones en tiempo real según el rol RBAC del usuario:
 * - ADMIN: suscribe `clients`, `payments`, `expenses`, `campaigns` y `settings/main`.
 * - COLLABORATOR activo: solo consulta `getDoc` individuales de `assignedClientIds`.
 */
export function subscribeDashboardData(
  user: User | null,
  onChange: (state: DashboardSnapshotState) => void
): Unsubscribe {
  const auth = getFirebaseAuth();
  if (!user || !auth.currentUser || auth.currentUser.uid !== user.uid) {
    onChange(createEmptyDashboardState());
    return () => {};
  }

  const db = getFirebaseDb();
  const state = createEmptyDashboardState();
  const unsubs: Unsubscribe[] = [];
  let active = true;

  const emit = () => {
    if (!active) return;
    state.syncStatus = computeSyncStatus(state.pending);
    onChange({
      ...state,
      access: state.access ? { ...state.access } : null,
      loaded: { ...state.loaded },
      pending: { ...state.pending },
      settings: { ...state.settings },
    });
  };

  const slowTimer = setTimeout(() => {
    if (!active) return;
    const allLoaded =
      state.loaded.clients &&
      state.loaded.payments &&
      state.loaded.expenses &&
      state.loaded.campaigns;
    if (!allLoaded) {
      state.slow = true;
      emit();
    }
  }, 10000);

  const checkAllLoaded = () => {
    if (
      state.loaded.clients &&
      state.loaded.payments &&
      state.loaded.expenses &&
      state.loaded.campaigns
    ) {
      clearTimeout(slowTimer);
      state.slow = false;
    }
  };

  const onError = (err: FirestoreError) => {
    state.error = mapFirestoreError(err);
    emit();
  };

  const subscribeCollection = <T extends { id: string }>(
    colName: "clients" | "payments" | "expenses" | "campaigns",
    assign: (docs: T[]) => void
  ) => {
    const unsub = onSnapshot(
      collection(db, colName),
      { includeMetadataChanges: true },
      (snap) => {
        const docs = snap.docs.map(
          (d) => ({ id: d.id, ...d.data() }) as T
        );
        assign(docs);
        state.loaded[colName] = true;
        state.pending[colName] = snap.metadata.hasPendingWrites;
        checkAllLoaded();
        emit();
      },
      onError
    );
    unsubs.push(unsub);
  };

  (async () => {
    try {
      const profile = await loadUserAccessProfile(user);
      if (!active) return;

      state.access = profile;

      if (!profile.role || !profile.isActive) {
        clearTimeout(slowTimer);
        state.slow = false;
        state.error = !profile.role
          ? "Tu cuenta no tiene un rol asignado en el sistema."
          : "Tu usuario se encuentra deshabilitado.";
        state.loaded = {
          clients: true,
          payments: true,
          expenses: true,
          campaigns: true,
          settings: true,
        };
        emit();
        return;
      }

      const role: UserRole = profile.role;
      const can = (moduleKey: ModuleKey) =>
        profile.permissions[moduleKey].canView;

      const subscribeSettings = () => {
        unsubs.push(
          onSnapshot(
            doc(db, "settings", "main"),
            { includeMetadataChanges: true },
            (snap) => {
              if (snap.exists()) {
                const parsed = settingsSchema.safeParse(snap.data());
                if (parsed.success) {
                  state.settings = parsed.data;
                }
              }
              state.loaded.settings = true;
              state.pending.settings = snap.metadata.hasPendingWrites;
              emit();
            },
            onError
          )
        );
      };

      const skip = (...cols: Array<keyof DashboardSnapshotState["loaded"]>) => {
        for (const col of cols) state.loaded[col] = true;
      };

      // Exhaustive per-role scope. Each collection is subscribed only when the
      // permission matrix grants canView AND firestore.rules allow that role.
      switch (role) {
        case "SUPERADMIN": {
          subscribeCollection<ClientRecord>("clients", (docs) => {
            state.clients = docs;
          });
          subscribeCollection<PaymentRecord>("payments", (docs) => {
            state.payments = docs;
          });
          subscribeCollection<ExpenseRecord>("expenses", (docs) => {
            state.expenses = docs;
          });
          subscribeCollection<CampaignRecord>("campaigns", (docs) => {
            state.campaigns = docs;
          });
          subscribeSettings();
          break;
        }
        case "COBRANZA": {
          if (can("clientes")) {
            subscribeCollection<ClientRecord>("clients", (docs) => {
              state.clients = docs;
            });
          } else skip("clients");
          if (can("cobranzas")) {
            subscribeCollection<PaymentRecord>("payments", (docs) => {
              state.payments = docs;
            });
          } else skip("payments");
          if (can("gastos")) {
            subscribeCollection<ExpenseRecord>("expenses", (docs) => {
              state.expenses = docs;
            });
          } else skip("expenses");
          skip("campaigns"); // rules: campaigns are not readable by COBRANZA
          if (can("cobranzas") || can("gastos") || can("costos")) {
            subscribeSettings();
          } else skip("settings");
          break;
        }
        case "VENTA": {
          if (can("clientes")) {
            subscribeCollection<ClientRecord>("clients", (docs) => {
              state.clients = docs;
            });
          } else skip("clients");
          skip("payments", "expenses", "settings");
          if (can("campanas")) {
            subscribeCollection<CampaignRecord>("campaigns", (docs) => {
              state.campaigns = docs;
            });
          } else skip("campaigns");
          break;
        }
        case "COLABORADOR":
        case "COMMUNITY":
        case "CLIENTE": {
          let syncVersion = 0;
          const unsubUser = onSnapshot(
            doc(db, "users", user.uid),
            (userSnap) => {
              const currentVersion = ++syncVersion;
              const userData = userSnap.exists()
                ? (userSnap.data() as Record<string, unknown>)
                : undefined;
              const nextAssignedClientIds = userSnap.exists()
                ? normalizeAssignedClientIds(userData?.assignedClientIds)
                : profile.assignedClientIds;

              void (async () => {
                try {
                  const assignedClients =
                    can("clientes") || can("marcas") || can("chats")
                      ? await fetchAssignedClients(nextAssignedClientIds)
                      : [];
                  if (!active || currentVersion !== syncVersion) return;

                  // CLIENTE never reads campaigns; COLABORADOR is denied by rules.
                  const campaigns =
                    role === "COMMUNITY" && can("campanas")
                      ? await fetchCampaignsForClients(nextAssignedClientIds)
                      : [];
                  if (!active || currentVersion !== syncVersion) return;

                  state.clients = assignedClients;
                  state.campaigns = campaigns;
                  state.error = null;
                  if (state.access) {
                    state.access = {
                      ...state.access,
                      assignedClientIds: nextAssignedClientIds,
                    };
                  }
                  skip(
                    "clients",
                    "payments",
                    "expenses",
                    "campaigns",
                    "settings"
                  );
                  clearTimeout(slowTimer);
                  state.slow = false;
                  emit();
                } catch (err) {
                  if (!active || currentVersion !== syncVersion) return;
                  clearTimeout(slowTimer);
                  state.slow = false;
                  state.error =
                    err instanceof Error
                      ? err.message
                      : "No se pudieron cargar los clientes asignados.";
                  skip(
                    "clients",
                    "payments",
                    "expenses",
                    "campaigns",
                    "settings"
                  );
                  emit();
                }
              })();
            },
            onError
          );
          unsubs.push(unsubUser);
          return;
        }
        default: {
          const unreachable: never = role;
          throw new Error(`Rol no soportado: ${String(unreachable)}`);
        }
      }
      checkAllLoaded();
      emit();
    } catch (err) {
      if (!active) return;
      clearTimeout(slowTimer);
      state.slow = false;
      state.error =
        err instanceof Error
          ? err.message
          : "No se pudo verificar el perfil de acceso.";
      emit();
    }
  })();

  return () => {
    active = false;
    clearTimeout(slowTimer);
    for (const unsub of unsubs) {
      try {
        unsub();
      } catch {
        // Ignorar errores al limpiar listeners cerrados
      }
    }
  };
}

/* ---------- Escrituras validadas con Zod ---------- */

export async function saveClient(
  input: ClientInput,
  id?: string
): Promise<string> {
  requireAuthenticatedUser();
  const data = stripUndefinedDeep(clientInputSchema.parse(input));
  const db = getFirebaseDb();
  const ref = id ? doc(db, "clients", id) : doc(collection(db, "clients"));
  await setDoc(ref, data, { merge: true });
  return ref.id;
}

export async function createClientWithInitialTerm(
  input: Omit<ClientInput, "terms" | "createdAt"> & {
    fee: number;
    cycle: Cycle;
  }
): Promise<string> {
  requireAuthenticatedUser();
  const { fee, cycle, ...clientFields } = input;
  const startDate = clientFields.startDate || todayIsoDate();
  const initialTerm = clientTermSchema.parse({
    from: startDate,
    fee,
    cycle,
    note: "Acuerdo inicial",
  });
  return saveClient({
    ...clientFields,
    startDate,
    createdAt: todayIsoDate(),
    terms: [initialTerm],
  });
}

export async function updateClientTerms(
  clientId: string,
  terms: ClientTerm[]
): Promise<void> {
  requireAuthenticatedUser();
  const id = z.string().trim().min(1).parse(clientId);
  const parsedTerms = stripUndefinedDeep(z.array(clientTermSchema).parse(terms));
  const db = getFirebaseDb();
  await updateDoc(doc(db, "clients", id), { terms: parsedTerms });
}

export async function addClientTerm(
  clientId: string,
  existingTerms: ClientTerm[],
  newTerm: ClientTerm
): Promise<ClientTerm[]> {
  const parsedTerm = clientTermSchema.parse(newTerm);
  const nextTerms = existingTerms
    .filter((t) => t.from !== parsedTerm.from)
    .concat(parsedTerm)
    .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  await updateClientTerms(clientId, nextTerms);
  return nextTerms;
}

export async function removeClientTerm(
  clientId: string,
  existingTerms: ClientTerm[],
  index: number
): Promise<ClientTerm[]> {
  const sorted = existingTerms
    .slice()
    .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  if (index < 0 || index >= sorted.length) {
    throw new Error("Índice de acuerdo fuera de rango.");
  }
  sorted.splice(index, 1);
  await updateClientTerms(clientId, sorted);
  return sorted;
}

export async function deleteClient(clientId: string): Promise<void> {
  requireAuthenticatedUser();
  const id = z.string().trim().min(1).parse(clientId);
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "clients", id));
}

export async function savePayment(
  input: PaymentInput,
  id?: string
): Promise<string> {
  requireAuthenticatedUser();
  const data = stripUndefinedDeep(paymentInputSchema.parse(input));
  const db = getFirebaseDb();
  const ref = id ? doc(db, "payments", id) : doc(collection(db, "payments"));
  await setDoc(ref, data);
  return ref.id;
}

export async function deletePayment(paymentId: string): Promise<void> {
  requireAuthenticatedUser();
  const id = z.string().trim().min(1).parse(paymentId);
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "payments", id));
}

export async function saveExpense(
  input: ExpenseInput,
  id?: string
): Promise<string> {
  requireAuthenticatedUser();
  const data = stripUndefinedDeep(expenseInputSchema.parse(input));
  const db = getFirebaseDb();
  const ref = id ? doc(db, "expenses", id) : doc(collection(db, "expenses"));
  await setDoc(ref, data);
  return ref.id;
}

export async function deleteExpense(expenseId: string): Promise<void> {
  requireAuthenticatedUser();
  const id = z.string().trim().min(1).parse(expenseId);
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "expenses", id));
}

export async function saveCampaign(
  input: CampaignInput,
  id?: string
): Promise<string> {
  requireAuthenticatedUser();
  const data = stripUndefinedDeep(campaignInputSchema.parse(input));
  const db = getFirebaseDb();
  const ref = id ? doc(db, "campaigns", id) : doc(collection(db, "campaigns"));
  await setDoc(ref, data);
  return ref.id;
}

export async function deleteCampaign(campaignId: string): Promise<void> {
  requireAuthenticatedUser();
  const id = z.string().trim().min(1).parse(campaignId);
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "campaigns", id));
}

export async function saveUsdRate(usdRate: number): Promise<void> {
  requireAuthenticatedUser();
  const data = settingsSchema.parse({ usdRate });
  const db = getFirebaseDb();
  await setDoc(doc(db, "settings", "main"), data);
}

export interface BackupImportSummary {
  clients: number;
  payments: number;
  expenses: number;
  campaigns: number;
  usdRateUpdated: boolean;
}

/**
 * Valida e importa un respaldo JSON completo en Firestore usando batches de hasta 450 operaciones.
 */
export async function importDashboardBackup(
  rawPayload: unknown
): Promise<BackupImportSummary> {
  requireAuthenticatedUser();
  const payload: BackupPayload = backupPayloadSchema.parse(rawPayload);
  const db = getFirebaseDb();

  const operations: Array<{
    path: [string, string];
    data: Record<string, unknown>;
  }> = [];

  const enqueue = <T extends { id: string }>(
    colName: "clients" | "payments" | "expenses" | "campaigns",
    items: T[]
  ) => {
    for (const item of items) {
      const { id, ...rest } = item;
      operations.push({
        path: [colName, id],
        data: stripUndefinedDeep(rest),
      });
    }
  };

  enqueue("clients", payload.clientes);
  enqueue("payments", payload.cobros);
  enqueue("expenses", payload.gastos);
  enqueue("campaigns", payload.campanas);

  let usdRateUpdated = false;
  if (payload.cotizacion) {
    operations.push({
      path: ["settings", "main"],
      data: stripUndefinedDeep(payload.cotizacion),
    });
    usdRateUpdated = true;
  }

  const BATCH_LIMIT = 450;
  for (let i = 0; i < operations.length; i += BATCH_LIMIT) {
    const slice = operations.slice(i, i + BATCH_LIMIT);
    const batch = writeBatch(db);
    for (const op of slice) {
      if (op.path[0] === "clients") {
        batch.set(doc(db, op.path[0], op.path[1]), op.data, { merge: true });
      } else {
        if (op.path[0] === "clients") {
        batch.set(doc(db, op.path[0], op.path[1]), op.data, { merge: true });
      } else {
        batch.set(doc(db, op.path[0], op.path[1]), op.data);
      }
      }
    }
    await batch.commit();
  }

  return {
    clients: payload.clientes.length,
    payments: payload.cobros.length,
    expenses: payload.gastos.length,
    campaigns: payload.campanas.length,
    usdRateUpdated,
  };
}
