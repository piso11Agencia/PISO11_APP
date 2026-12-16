"use client";

import { useState, type FormEvent } from "react";
import { SERVICE_CURRENCIES } from "@/constants/brand-workspace";
import {
  SERVICE_PLAN_CATEGORIES,
  SERVICE_PLAN_PERIODS,
  servicePlanInputSchema,
} from "@/lib/schemas/service-plans";
import type {
  ServicePlanCurrency,
  ServicePlanInput,
  ServicePlanRecord,
} from "@/types/service-plans";

interface ServicePlanFormModalProps {
  plan?: ServicePlanRecord | null;
  onClose: () => void;
  onSubmit: (input: ServicePlanInput, planId?: string) => Promise<void>;
}

export function ServicePlanFormModal({
  plan,
  onClose,
  onSubmit,
}: ServicePlanFormModalProps) {
  const isEdit = Boolean(plan);

  const [name, setName] = useState(plan?.name ?? "");
  const [category, setCategory] = useState(
    plan?.category ?? SERVICE_PLAN_CATEGORIES[0]
  );
  const [suggestedPeriod, setSuggestedPeriod] = useState(
    plan?.suggestedPeriod ?? SERVICE_PLAN_PERIODS[0]
  );
  const [suggestedCurrency, setSuggestedCurrency] =
    useState<ServicePlanCurrency>(plan?.suggestedCurrency ?? "ARS");
  const [referencePrice, setReferencePrice] = useState(
    plan?.referencePrice != null ? String(plan.referencePrice) : ""
  );
  const [notes, setNotes] = useState(plan?.notes ?? "");
  const [active, setActive] = useState(plan?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedPrice = referencePrice.trim();
    const parsedPrice = trimmedPrice === "" ? null : Number(trimmedPrice);
    if (trimmedPrice !== "" && (!Number.isFinite(parsedPrice) || parsedPrice === null)) {
      setError("El precio de referencia debe ser un número válido.");
      return;
    }

    const parsed = servicePlanInputSchema.safeParse({
      name,
      category,
      suggestedPeriod,
      suggestedCurrency,
      referencePrice: parsedPrice,
      notes: notes.trim() || undefined,
      active,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Revisá los datos del plan."
      );
      return;
    }

    setSaving(true);
    try {
      await onSubmit(parsed.data, plan?.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar el plan."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
      >
        <h3>{isEdit ? "Editar plan / servicio" : "Nuevo plan / servicio"}</h3>

        <div className="fgrid">
          <label className="fld full">
            <span>Nombre del plan o servicio</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Gestión Redes Full"
              maxLength={120}
              required
              autoFocus
            />
          </label>

          <label className="fld">
            <span>Categoría</span>
            <input
              list="service-plan-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Ej: Redes Sociales"
              maxLength={80}
              required
            />
            <datalist id="service-plan-categories">
              {SERVICE_PLAN_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </label>

          <label className="fld">
            <span>Período sugerido</span>
            <input
              list="service-plan-periods"
              value={suggestedPeriod}
              onChange={(e) => setSuggestedPeriod(e.target.value)}
              placeholder="Mensual"
              maxLength={80}
            />
            <datalist id="service-plan-periods">
              {SERVICE_PLAN_PERIODS.map((period) => (
                <option key={period} value={period} />
              ))}
            </datalist>
          </label>

          <label className="fld">
            <span>Moneda sugerida</span>
            <select
              value={suggestedCurrency}
              onChange={(e) =>
                setSuggestedCurrency(e.target.value as ServicePlanCurrency)
              }
            >
              {SERVICE_CURRENCIES.map((curr) => (
                <option key={curr} value={curr}>
                  {curr}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Precio de referencia (opcional)</span>
            <input
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={referencePrice}
              onChange={(e) => setReferencePrice(e.target.value)}
              placeholder="Opcional (sin precio base)"
            />
            <small>Dejalo vacío si el importe se define por cliente.</small>
          </label>

          <label className="fld full">
            <span>Notas / alcance base (opcional)</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalle breve de entregables o aclaraciones"
              maxLength={1000}
            />
          </label>

          <label
            className="fld full"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: "var(--accent)" }}
            />
            <span style={{ color: "var(--ink)" }}>
              Plan activo (disponible en Clientes y Workspace)
            </span>
          </label>
        </div>

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}

        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button type="submit" className="btn pri" disabled={saving}>
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
}
