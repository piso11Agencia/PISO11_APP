import fs from "node:fs";
import path from "node:path";
import { sendClientWelcomeEmail, sendUserWelcomeEmail } from "../lib/email/resend";
import { isSendableEmail } from "../lib/email/validation";

function loadEnvLocal(filePath: string): void {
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

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const useOnboardingSender = args.includes("--onboarding");
  const targetEmail = args.find((arg) => !arg.startsWith("--"));

  if (!targetEmail || !isSendableEmail(targetEmail)) {
    console.error(
      "Uso: pnpm --dir piso_11 dlx tsx scripts/test-resend-emails.ts <tu-email@dominio.com> [--onboarding]"
    );
    process.exit(1);
  }

  const envLocalPath = path.join(process.cwd(), ".env.local");
  loadEnvLocal(envLocalPath);

  if (useOnboardingSender) {
    process.env.RESEND_FROM_EMAIL = "Piso 11 <onboarding@resend.dev>";
  }

  console.log(`Enviando correos de prueba a: ${targetEmail}`);
  console.log(
    `Remitente configurado: ${process.env.RESEND_FROM_EMAIL || "(no definido)"}`
  );

  const userResult = await sendUserWelcomeEmail({
    name: "Usuario de Prueba",
    email: targetEmail,
    role: "COLABORADOR",
  });
  console.log("1) Bienvenida de Usuario:", userResult);

  const clientResult = await sendClientWelcomeEmail({
    name: "Marca de Prueba Piso 11",
    email: targetEmail,
    contact: "Contacto de Prueba",
    planName: "Plan Redes & Pauta",
  });
  console.log("2) Bienvenida de Cliente:", clientResult);

  const anyFailed = !userResult.emailSent || !clientResult.emailSent;
  if (anyFailed) {
    console.warn(
      "\nAlguno de los envíos no se completó. Si el dominio aún no está verificado en Resend, probá con --onboarding (solo funciona enviando al email dueño de la cuenta Resend)."
    );
    process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error("Error ejecutando prueba de Resend:", err);
  process.exit(1);
});
