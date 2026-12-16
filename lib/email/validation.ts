const BASIC_EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

const BLOCKED_TLD_SUFFIXES = [".local", ".invalid", ".example", ".test"] as const;

const BLOCKED_DOMAINS = [
  "sin-email.local",
  "ficticio.com",
  "ficticio.com.ar",
  "placeholder.com",
  "example.com",
  "example.org",
  "example.net",
  "test.com",
] as const;

const BLOCKED_LOCAL_PREFIXES = [
  "no-tiene@",
  "notiene@",
  "sin-email@",
  "sinemail@",
  "sin-mail@",
  "sinmail@",
  "ficticio@",
  "placeholder@",
  "noreply@",
] as const;

/**
 * Returns true only when the email has valid syntax and is not a fictitious,
 * placeholder, or no-reply address.
 */
export function isSendableEmail(email?: string | null): boolean {
  if (typeof email !== "string") return false;
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || /\s/.test(trimmed)) return false;
  if (!BASIC_EMAIL_REGEX.test(trimmed)) return false;

  if (BLOCKED_LOCAL_PREFIXES.some((prefix) => trimmed.startsWith(prefix))) {
    return false;
  }

  const atIndex = trimmed.lastIndexOf("@");
  if (atIndex === -1) return false;
  const domain = trimmed.slice(atIndex + 1);

  if (BLOCKED_TLD_SUFFIXES.some((suffix) => domain.endsWith(suffix))) {
    return false;
  }

  if (
    BLOCKED_DOMAINS.some(
      (blocked) => domain === blocked || domain.endsWith(`.${blocked}`)
    )
  ) {
    return false;
  }

  return true;
}

/** Escapes HTML special characters for safe interpolation inside email templates. */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
