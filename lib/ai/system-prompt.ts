import { getAdminDb } from "@/lib/firebase-admin";

export interface BrandSystemPromptInput {
  clientName: string;
  brandGuidelinesText?: string;
  toneOfVoice?: string;
  monthlyGoals?: string;
}

export function buildBrandSystemPrompt({
  clientName,
  brandGuidelinesText,
  toneOfVoice,
  monthlyGoals,
}: BrandSystemPromptInput): string {
  const safeName = clientName.trim() || "Cliente";
  const guidelines = brandGuidelinesText?.trim();
  const tone = toneOfVoice?.trim();
  const goals = monthlyGoals?.trim();

  return [
    `Sos el asistente estratégico y creativo de la agencia PISO 11 trabajando exclusivamente para la marca "${safeName}".`,
    "Respondé siempre en español claro, accionable y profesional, alineado estrictamente con el contexto de marca provisto abajo.",
    "",
    "## Tono de voz de la marca",
    tone || "No se definió un tono de voz específico; mantené un tono claro, cercano y profesional.",
    "",
    "## Objetivos mensuales",
    goals || "No se cargaron objetivos mensuales específicos para este período.",
    "",
    "## Manual de marca completo",
    guidelines || "No se cargó un manual de marca todavía. Si falta información crítica de marca, indicáselo brevemente al usuario antes de asumirla.",
    "",
    "Reglas de respuesta:",
    "- Respetá el tono de voz, los lineamientos de marca y los objetivos mensuales en cada propuesta.",
    "- Si el usuario pide copys, guiones, ideas de campaña o análisis, entregalos listos para usar.",
    "- Nunca inventes métricas o hechos internos que no estén en el contexto ni en la conversación.",
  ].join("\n");
}

export async function loadBrandSystemPrompt(clientId: string): Promise<string> {
  const db = getAdminDb();
  const [clientSnap, workspaceSnap] = await Promise.all([
    db.collection("clients").doc(clientId).get(),
    db.collection("brandWorkspaces").doc(clientId).get(),
  ]);

  const clientData = clientSnap.exists
    ? (clientSnap.data() as Record<string, unknown>)
    : undefined;
  const workspaceData = workspaceSnap.exists
    ? (workspaceSnap.data() as Record<string, unknown>)
    : undefined;

  const clientName =
    typeof clientData?.name === "string" && clientData.name.trim()
      ? clientData.name.trim()
      : "Cliente";

  return buildBrandSystemPrompt({
    clientName,
    brandGuidelinesText:
      typeof workspaceData?.brandGuidelinesText === "string"
        ? workspaceData.brandGuidelinesText
        : "",
    toneOfVoice:
      typeof workspaceData?.toneOfVoice === "string"
        ? workspaceData.toneOfVoice
        : "",
    monthlyGoals:
      typeof workspaceData?.monthlyGoals === "string"
        ? workspaceData.monthlyGoals
        : "",
  });
}
