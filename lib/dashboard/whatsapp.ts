import { dLabel, type DueAlertInfo } from "@/lib/dashboard/calculations";
import type { ClientRecord } from "@/lib/schemas/domain";

/**
 * Normaliza un teléfono libre a formato numérico internacional para `wa.me`.
 * Devuelve `null` si está vacío o tiene menos de 8 dígitos válidos.
 */
export function normalizeWhatsAppPhone(
  rawPhone?: string | null
): string | null {
  if (!rawPhone) return null;
  let digits = rawPhone.replace(/\D+/g, "");
  if (digits.length < 8) return null;

  if (digits.startsWith("0") && digits.length >= 10) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    digits = `549${digits}`;
  }
  return digits;
}

export function buildClientWhatsAppMessage(
  client: Pick<ClientRecord, "name" | "contact">,
  alert: DueAlertInfo
): string {
  const targetName = client.contact?.trim() || client.name;
  const ddMm = alert.dueDate ? dLabel(alert.dueDate) : "este mes";

  if (alert.trafficLight === "vencido") {
    return `Hola, nos comunicamos de Piso 11 por ${client.name}. Te avisamos que el pago con vencimiento el ${ddMm} ya se encuentra vencido. ¿Cómo podemos coordinarlo?`;
  }

  if (alert.trafficLight === "proximo") {
    if (alert.daysUntilDue === 0) {
      return `Hola ${targetName}, te escribimos de Piso 11 para recordarte que tu abono/factura vence hoy (${ddMm}). ¡Cualquier consulta estamos a disposición!`;
    }
    const days = alert.daysUntilDue ?? 1;
    const unit = days === 1 ? "día" : "días";
    return `Hola ${targetName}, te escribimos de Piso 11 para recordarte que tu abono/factura vence en ${days} ${unit} (el ${ddMm}). ¡Cualquier consulta estamos a disposición!`;
  }

  return `Hola, nos comunicamos de Piso 11 con ${client.name} para coordinar nuestra próxima reunión/cita. ¿Qué día y horario te queda cómodo?`;
}

export function buildClientWhatsAppUrl(
  client: Pick<ClientRecord, "name" | "contact" | "phone">,
  alert: DueAlertInfo
): string | null {
  const digits = normalizeWhatsAppPhone(client.phone);
  if (!digits) return null;
  const message = buildClientWhatsAppMessage(client, alert);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
