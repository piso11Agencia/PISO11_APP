import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getFirebaseAdminConfig } from "@/lib/schemas/env";

let cachedAdminApp: App | null = null;
let cachedAdminAuth: Auth | null = null;
let cachedAdminDb: Firestore | null = null;

function assertServerEnvironment() {
  if (typeof window !== "undefined") {
    throw new Error("firebase-admin solo puede ejecutarse en el servidor.");
  }
}

export function getAdminApp(): App {
  assertServerEnvironment();
  if (cachedAdminApp) return cachedAdminApp;

  if (getApps().length > 0) {
    cachedAdminApp = getApp();
    return cachedAdminApp;
  }

  const config = getFirebaseAdminConfig();
  cachedAdminApp = initializeApp({
    credential: cert({
      projectId: config.projectId,
      clientEmail: config.clientEmail,
      privateKey: config.privateKey,
    }),
  });

  return cachedAdminApp;
}

export function getAdminAuth(): Auth {
  assertServerEnvironment();
  if (cachedAdminAuth) return cachedAdminAuth;

  cachedAdminAuth = getAuth(getAdminApp());
  return cachedAdminAuth;
}

export function getAdminDb(): Firestore {
  assertServerEnvironment();
  if (cachedAdminDb) return cachedAdminDb;

  cachedAdminDb = getFirestore(getAdminApp());
  return cachedAdminDb;
}
