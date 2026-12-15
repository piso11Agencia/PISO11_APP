import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";
import {
  loginInputSchema,
  resetPasswordInputSchema,
} from "@/lib/schemas/domain";

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "El mail o la contraseña no son correctos.",
  "auth/invalid-email": "Revisá que el mail esté bien escrito.",
  "auth/user-not-found": "Ese mail no tiene acceso.",
  "auth/wrong-password": "El mail o la contraseña no son correctos.",
  "auth/too-many-requests":
    "Demasiados intentos. Esperá unos minutos y probá de nuevo.",
  "auth/network-request-failed":
    "No hay conexión. Para entrar la primera vez necesitás internet.",
};

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : undefined;

  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }
  return code ? `${fallback} (${code}).` : fallback;
}

export async function loginWithEmail(
  rawEmail: string,
  rawPassword: string
): Promise<User> {
  const parsed = loginInputSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Datos inválidos.");
  }

  const auth = getFirebaseAuth();
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      parsed.data.email,
      parsed.data.password
    );
    return credential.user;
  } catch (error) {
    throw new Error(getAuthErrorMessage(error, "No se pudo entrar"));
  }
}

export async function resetPassword(rawEmail: string): Promise<void> {
  const parsed = resetPasswordInputSchema.safeParse({ email: rawEmail });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Mail inválido.");
  }

  const auth = getFirebaseAuth();
  try {
    await sendPasswordResetEmail(auth, parsed.data.email);
  } catch (error) {
    throw new Error(getAuthErrorMessage(error, "No se pudo enviar el mail"));
  }
}

export async function logout(): Promise<void> {
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export function subscribeAuthState(
  callback: (user: User | null) => void
): Unsubscribe {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, callback);
}
