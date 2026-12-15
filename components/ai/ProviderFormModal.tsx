"use client";

import { useState, type FormEvent } from "react";
import {
  AI_PROVIDER_PRESETS,
  AI_PROVIDER_TYPE_LABELS,
  AI_SETTINGS_COPY,
} from "@/constants/ai";
import {
  createAiProviderSchema,
  updateAiProviderSchema,
  type CreateAiProviderInput,
  type UpdateAiProviderInput,
} from "@/lib/schemas/ai";
import type { AiProviderType, MaskedAiProvider } from "@/types/ai";

interface ProviderFormModalProps {
  open: boolean;
  provider: MaskedAiProvider | null;
  onClose: () => void;
  onCreate: (input: CreateAiProviderInput) => Promise<void>;
  onUpdate: (providerId: string, input: UpdateAiProviderInput) => Promise<void>;
}

export function ProviderFormModal({
  open,
  provider,
  onClose,
  onCreate,
  onUpdate,
}: ProviderFormModalProps) {
  const isEditing = Boolean(provider);
  const defaultPreset = AI_PROVIDER_PRESETS[0];
  const [selectedType, setSelectedType] = useState<AiProviderType>(
    () => provider?.type ?? defaultPreset.type
  );
  const [name, setName] = useState(
    () => provider?.name ?? defaultPreset.defaultName
  );
  const [baseUrl, setBaseUrl] = useState(
    () => provider?.baseUrl ?? (provider ? "" : defaultPreset.defaultBaseUrl)
  );
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isActive, setIsActive] = useState(() => provider?.isActive ?? true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!open) return null;

  const activePreset =
    AI_PROVIDER_PRESETS.find((p) => p.type === selectedType) ??
    AI_PROVIDER_PRESETS[0];

  const handleSelectPreset = (type: AiProviderType) => {
    if (isEditing) return;
    const prevPreset = AI_PROVIDER_PRESETS.find((p) => p.type === selectedType);
    const nextPreset = AI_PROVIDER_PRESETS.find((p) => p.type === type);
    if (!nextPreset) return;

    setSelectedType(type);
    if (!name.trim() || name === prevPreset?.defaultName) {
      setName(nextPreset.defaultName);
    }
    setBaseUrl(nextPreset.defaultBaseUrl);
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);

    if (isEditing && provider) {
      const payload: UpdateAiProviderInput = {
        name: name.trim(),
        isActive,
        ...(activePreset.showBaseUrl
          ? { baseUrl: baseUrl.trim() || null }
          : {}),
        ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
      };
      const parsed = updateAiProviderSchema.safeParse(payload);
      if (!parsed.success) {
        setFormError(
          parsed.error.issues[0]?.message ?? "Revisá los datos ingresados."
        );
        return;
      }

      setSubmitting(true);
      try {
        await onUpdate(provider.id, parsed.data);
        onClose();
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : AI_SETTINGS_COPY.saveError
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const payload: CreateAiProviderInput = {
      name: name.trim(),
      type: selectedType,
      baseUrl: activePreset.showBaseUrl ? baseUrl.trim() || undefined : undefined,
      apiKey: apiKey.trim() || undefined,
      isActive,
    };

    const parsed = createAiProviderSchema.safeParse(payload);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Revisá los datos ingresados."
      );
      return;
    }

    setSubmitting(true);
    try {
      await onCreate(parsed.data);
      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : AI_SETTINGS_COPY.saveError
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07070b]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="provider-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#101017] p-6 text-[#f4f4f8] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#b8ff1f]">
              {isEditing ? "Editar proveedor" : "Nuevo proveedor BYOK"}
            </p>
            <h3
              id="provider-modal-title"
              className="mt-1 text-lg font-bold tracking-tight text-[#f4f4f8]"
            >
              {isEditing
                ? `${provider?.name} (${AI_PROVIDER_TYPE_LABELS[selectedType]})`
                : "Configurar proveedor de IA"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-white/10 bg-[#14141d] px-2.5 py-1 text-xs font-medium text-[#b4b4c4] transition hover:border-white/25 hover:text-[#f4f4f8]"
          >
            Cerrar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {!isEditing && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#b4b4c4]">
                Preset rápido
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                {AI_PROVIDER_PRESETS.map((preset) => {
                  const active = preset.type === selectedType;
                  return (
                    <button
                      key={preset.type}
                      type="button"
                      onClick={() => handleSelectPreset(preset.type)}
                      className={
                        active
                          ? "rounded-xl border border-[#b8ff1f]/60 bg-[#b8ff1f]/12 p-3 text-left transition"
                          : "rounded-xl border border-white/10 bg-[#14141d] p-3 text-left transition hover:border-white/25"
                      }
                    >
                      <p
                        className={
                          active
                            ? "text-sm font-bold text-[#b8ff1f]"
                            : "text-sm font-semibold text-[#f4f4f8]"
                        }
                      >
                        {preset.label}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-[#b4b4c4]">
                        {preset.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-[#b4b4c4]">
              <span>Nombre visible</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. OpenAI Agencia"
                maxLength={80}
                className="rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/40 focus:border-[#b8ff1f] focus:outline-none"
              />
            </label>

            {activePreset.showBaseUrl && (
              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#b4b4c4]">
                <span>
                  Base URL{" "}
                  {activePreset.requiresBaseUrl ? "(obligatoria)" : "(opcional)"}
                </span>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.ejemplo.com/v1"
                  maxLength={300}
                  className="rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/40 focus:border-[#b8ff1f] focus:outline-none"
                />
              </label>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#b4b4c4]">
              <span>API Key</span>
              {isEditing && provider?.maskedKey && (
                <span className="font-mono text-[11px] text-[#b4b4c4]/80">
                  Actual: {provider.maskedKey}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type={showKey ? "text" : "password"}
                autoComplete="off"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  isEditing && provider?.hasApiKey
                    ? AI_SETTINGS_COPY.replaceKeyHint
                    : activePreset.apiKeyPlaceholder
                }
                maxLength={500}
                className="flex-1 rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 font-mono text-sm text-[#f4f4f8] placeholder:font-sans placeholder:text-[#b4b4c4]/40 focus:border-[#b8ff1f] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="rounded-xl border border-white/10 bg-[#14141d] px-3 py-2 text-xs font-medium text-[#b4b4c4] transition hover:border-white/25 hover:text-[#f4f4f8]"
              >
                {showKey ? "Ocultar" : "Ver"}
              </button>
            </div>
            {isEditing && provider?.hasApiKey && (
              <p className="text-[11px] text-[#b4b4c4]/75">
                {AI_SETTINGS_COPY.replaceKeyHint}
              </p>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#f4f4f8]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-[#0b0b12] accent-[#b8ff1f]"
            />
            <span>Proveedor activo (disponible para el Chat IA)</span>
          </label>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/35 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {formError}
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-white/10 bg-[#14141d] px-4 py-2 text-sm font-medium text-[#b4b4c4] transition hover:border-white/25 hover:text-[#f4f4f8]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#b8ff1f] px-4 py-2 text-sm font-bold text-[#0b0b12] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Guardando…"
                : isEditing
                  ? "Guardar cambios"
                  : "Crear proveedor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
