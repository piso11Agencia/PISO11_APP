"use client";

import { useState, type FormEvent } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { ADMIN_COPY } from "@/constants/admin";
import { updateFxSettingsSchema } from "@/lib/schemas/fx";

export function useAdminUsdSettings() {
  const { user, data, isAdmin, fxQuote, fxLoading, refreshFx, showToast } =
    useDashboard();
  const [draftRate, setDraftRate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentRate = fxQuote?.rate ?? data.settings.usdRate;
  const usdRateValue =
    draftRate !== null ? draftRate : String(currentRate);

  const handleRefreshBna = async () => {
    setError(null);
    await refreshFx(true);
    showToast("Cotización BNA actualizada");
  };

  const sendFxModeUpdate = async (body: {
    fxMode: "auto_bna" | "manual";
    usdRate?: number;
  }) => {
    if (!user) {
      throw new Error("Sesión no disponible.");
    }
    const idToken = await user.getIdToken();
    const response = await fetch("/api/fx/bna-venta", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    });
    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
    } | null;
    if (!response.ok || !json?.ok) {
      throw new Error(json?.error ?? "No se pudo actualizar la cotización.");
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsed = updateFxSettingsSchema.safeParse({
      fxMode: "manual",
      usdRate: Number(usdRateValue),
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Cotización inválida.");
      return;
    }

    setSaving(true);
    try {
      await sendFxModeUpdate({
        fxMode: "manual",
        usdRate: parsed.data.usdRate,
      });
      await refreshFx(false);
      setDraftRate(null);
      showToast(ADMIN_COPY.usdSuccess);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la cotización."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchToAutoBna = async () => {
    setError(null);
    setSaving(true);
    try {
      await sendFxModeUpdate({ fxMode: "auto_bna" });
      await refreshFx(true);
      setDraftRate(null);
      showToast("Modo automático BNA Venta activado");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo reactivar BNA automático."
      );
    } finally {
      setSaving(false);
    }
  };

  return {
    currentRate,
    fxQuote,
    fxLoading,
    isAdmin,
    usdRateValue,
    setUsdRateValue: setDraftRate,
    saving,
    error,
    handleRefreshBna,
    handleSubmit,
    handleSwitchToAutoBna,
  };
}
