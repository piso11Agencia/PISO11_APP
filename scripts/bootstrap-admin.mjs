import fs from "node:fs";
import path from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function loadEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eqIndex = rawLine.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = rawLine.slice(0, eqIndex).trim();
    let value = rawLine.slice(eqIndex + 1).trim();

    const quote =
      value.startsWith('"') || value.startsWith("'") ? value[0] : null;
    if (quote) {
      value = value.slice(1);
      while (!value.endsWith(quote) && i + 1 < lines.length) {
        i += 1;
        value += `\n${lines[i]}`;
      }
      if (value.endsWith(quote)) {
        value = value.slice(0, -1);
      }
    }

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

async function resolveOrCreateUser(auth, { email, password, name }) {
  try {
    const existing = await auth.getUserByEmail(email);
    return { userRecord: existing, created: false };
  } catch (err) {
    if (err?.code !== "auth/user-not-found") {
      throw err;
    }
    if (!password || password.length < 6) {
      console.error(
        `El usuario ${email} no existe en Firebase Auth. Pasá una contraseña inicial (>= 6 caracteres):`
      );
      console.error(
        "  pnpm bootstrap:admin <email-del-admin> <contraseña-inicial> [nombre]"
      );
      process.exit(1);
    }
    const createdUser = await auth.createUser({
      email,
      password,
      displayName: name || email.split("@")[0] || "Administrador Piso 11",
      emailVerified: true,
    });
    return { userRecord: createdUser, created: true };
  }
}

async function main() {
  const projectRoot = process.cwd();
  loadEnvLocal(path.join(projectRoot, ".env.local"));

  const targetEmail = (
    process.argv[2] ||
    process.env.SUPER_ADMIN_EMAIL ||
    process.env.ADMIN_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();

  const initialPassword =
    process.argv[3] ||
    process.env.SUPER_ADMIN_PASSWORD ||
    process.env.ADMIN_PASSWORD ||
    "";

  const initialName = (
    process.argv[4] ||
    process.env.SUPER_ADMIN_NAME ||
    ""
  ).trim();

  if (!targetEmail || !targetEmail.includes("@")) {
    console.error(
      "Uso: pnpm bootstrap:admin <email-del-admin> [contraseña-si-no-existe] [nombre]"
    );
    process.exit(1);
  }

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
      "Faltan FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL o FIREBASE_ADMIN_PRIVATE_KEY en .env.local."
    );
    process.exit(1);
  }

  if (getApps().length === 0) {
    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }

  const auth = getAuth();
  const db = getFirestore();

  const { userRecord, created } = await resolveOrCreateUser(auth, {
    email: targetEmail,
    password: initialPassword,
    name: initialName,
  });

  await auth.setCustomUserClaims(userRecord.uid, {
    role: "SUPERADMIN",
    isActive: true,
  });

  const userRef = db.collection("users").doc(userRecord.uid);
  const existing = await userRef.get();
  const existingData = existing.exists ? existing.data() : undefined;
  const now = new Date().toISOString();

  const payload = {
    userId: userRecord.uid,
    uid: userRecord.uid,
    name:
      initialName ||
      existingData?.name ||
      userRecord.displayName ||
      targetEmail.split("@")[0] ||
      "Administrador Piso 11",
    email: userRecord.email || targetEmail,
    role: "SUPERADMIN",
    isActive: true,
    updatedAt: now,
  };

  if (!existing.exists) {
    payload.assignedClientIds = [];
    payload.createdAt = now;
  }

  await userRef.set(payload, { merge: true });

  console.log(
    `OK (${created ? "creado" : "promovido"}): usuario ${userRecord.uid} (${payload.email}) configurado como SUPERADMIN activo en Auth y users/${userRecord.uid}.`
  );
  console.log("Cerrá sesión en /gestion y volvé a ingresar para refrescar el token.");
}

main().catch((err) => {
  console.error("Error ejecutando bootstrap-admin:", err?.message || err);
  process.exit(1);
});
