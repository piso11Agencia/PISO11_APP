"use client";

import { useState } from "react";
import { AiUsageAnalyticsSection } from "@/components/ai/AiUsageAnalyticsSection";
import { ProviderFormModal } from "@/components/ai/ProviderFormModal";
import { AI_PROVIDER_TYPE_LABELS, AI_SETTINGS_COPY } from "@/constants/ai";
import { useAiProviders } from "@/hooks/useAiProviders";
import type {
  AiConnectionStatus,
  MaskedAiProvider,
} from "@/types/ai";

type ActiveTab = "providers" | "usage";
type ModelFilterMode = "all" | "enabled";

function ConnectionStatusBadge({ status }: { status: AiConnectionStatus }) {
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {AI_SETTINGS_COPY.configuredBadge}
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
        {AI_SETTINGS_COPY.errorBadge}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#b4b4c4]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#b4b4c4]" />
      {AI_SETTINGS_COPY.unconfiguredBadge}
    </span>
  );
}

function formatDateTime(iso?: string): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function ProviderCard({
  provider,
  busyAction,
  onTest,
  onSync,
  onEdit,
  onToggleActive,
  onRevokeKey,
  onDelete,
  onToggleModel,
}: {
  provider: MaskedAiProvider;
  busyAction?: string;
  onTest: () => void;
  onSync: () => void;
  onEdit: () => void;
  onToggleActive: () => void;
  onRevokeKey: () => void;
  onDelete: () => void;
  onToggleModel: (modelId: string) => void;
}) {
  const [confirmAction, setConfirmAction] = useState<
    "revoke" | "delete" | null
  >(null);
  const [modelSearch, setModelSearch] = useState("");
  const [modelFilter, setModelFilter] = useState<ModelFilterMode>("all");

  const isBusy = Boolean(busyAction);
  const enabledCount = provider.models.filter((m) => m.isEnabled).length;

  const filteredModels = provider.models.filter((model) => {
    if (modelFilter === "enabled" && !model.isEnabled) return false;
    const q = modelSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      model.label.toLowerCase().includes(q) ||
      model.id.toLowerCase().includes(q)
    );
  });

  return (
    <article className="rounded-2xl border border-white/10 bg-[#14141d] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-[#f4f4f8]">
              {provider.name}
            </h3>
            <span className="rounded-md border border-white/10 bg-[#0b0b12] px-2 py-0.5 text-[11px] font-medium text-[#b4b4c4]">
              {AI_PROVIDER_TYPE_LABELS[provider.type]}
            </span>
            <ConnectionStatusBadge status={provider.connectionStatus} />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#b4b4c4]">
            <span>
              Key:{" "}
              <code className="font-mono text-[#f4f4f8]">
                {provider.hasApiKey
                  ? provider.maskedKey || "Configurada"
                  : "Sin API key"}
              </code>
            </span>
            {provider.baseUrl && (
              <span className="truncate">
                URL:{" "}
                <code className="font-mono text-[#f4f4f8]">
                  {provider.baseUrl}
                </code>
              </span>
            )}
            {provider.lastCheckedAt && (
              <span>Verificada: {formatDateTime(provider.lastCheckedAt)}</span>
            )}
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0b0b12] px-3 py-1.5 text-xs font-semibold text-[#f4f4f8]">
          <input
            type="checkbox"
            checked={provider.isActive}
            disabled={isBusy}
            onChange={onToggleActive}
            className="h-3.5 w-3.5 rounded accent-[#b8ff1f]"
          />
          <span>
            {provider.isActive
              ? AI_SETTINGS_COPY.activeLabel
              : AI_SETTINGS_COPY.inactiveLabel}
          </span>
        </label>
      </div>

      {provider.connectionStatus === "error" && provider.lastError && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-rose-500/30 bg-rose-950/40 px-3.5 py-2 text-xs text-rose-200"
        >
          {provider.lastError}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onTest}
          disabled={isBusy || !provider.hasApiKey}
          className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-1.5 text-xs font-semibold text-[#f4f4f8] transition hover:border-[#b8ff1f]/60 hover:text-[#b8ff1f] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {busyAction === "testing"
            ? AI_SETTINGS_COPY.testingButton
            : AI_SETTINGS_COPY.testButton}
        </button>

        <button
          type="button"
          onClick={onSync}
          disabled={isBusy || !provider.hasApiKey}
          className="rounded-xl bg-[#b8ff1f] px-3 py-1.5 text-xs font-bold text-[#0b0b12] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {busyAction === "syncing"
            ? AI_SETTINGS_COPY.syncingButton
            : AI_SETTINGS_COPY.syncButton}
        </button>

        <button
          type="button"
          onClick={onEdit}
          disabled={isBusy}
          className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-1.5 text-xs font-semibold text-[#b4b4c4] transition hover:border-white/30 hover:text-[#f4f4f8] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {AI_SETTINGS_COPY.editButton}
        </button>

        {provider.hasApiKey && (
          <button
            type="button"
            onClick={() => setConfirmAction("revoke")}
            disabled={isBusy}
            className="rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {AI_SETTINGS_COPY.revokeKeyButton}
          </button>
        )}

        <button
          type="button"
          onClick={() => setConfirmAction("delete")}
          disabled={isBusy}
          className="ml-auto rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {AI_SETTINGS_COPY.deleteButton}
        </button>
      </div>

      {confirmAction && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-[#0b0b12] px-3.5 py-2.5 text-xs">
          <span className="text-[#f4f4f8]">
            {confirmAction === "revoke"
              ? AI_SETTINGS_COPY.confirmRevokeKey
              : AI_SETTINGS_COPY.confirmDeleteProvider}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="rounded-lg border border-white/10 px-2.5 py-1 text-[#b4b4c4] hover:text-[#f4f4f8]"
            >
              {AI_SETTINGS_COPY.confirmCancel}
            </button>
            <button
              type="button"
              onClick={() => {
                const action = confirmAction;
                setConfirmAction(null);
                if (action === "revoke") onRevokeKey();
                else onDelete();
              }}
              className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-500"
            >
              {AI_SETTINGS_COPY.confirmYes}
            </button>
          </div>
        </div>
      )}

      {/* Models List */}
      <div className="mt-4 rounded-xl border border-white/10 bg-[#0b0b12] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#f4f4f8]">
              {AI_SETTINGS_COPY.modelsTitle} ({enabledCount}/
              {provider.models.length})
            </h4>
            {provider.modelsSyncedAt && (
              <p className="mt-0.5 text-[11px] text-[#b4b4c4]/70">
                Sincronizados: {formatDateTime(provider.modelsSyncedAt)}
              </p>
            )}
          </div>

          {provider.models.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                placeholder={AI_SETTINGS_COPY.modelsSearchPlaceholder}
                className="w-48 rounded-lg border border-white/15 bg-[#14141d] px-2.5 py-1.5 text-xs text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none"
              />
              <div className="inline-flex rounded-lg border border-white/10 bg-[#14141d] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setModelFilter("all")}
                  className={
                    modelFilter === "all"
                      ? "rounded-md bg-[#b8ff1f] px-2 py-1 font-bold text-[#0b0b12]"
                      : "rounded-md px-2 py-1 text-[#b4b4c4] hover:text-[#f4f4f8]"
                  }
                >
                  {AI_SETTINGS_COPY.filterAllModels}
                </button>
                <button
                  type="button"
                  onClick={() => setModelFilter("enabled")}
                  className={
                    modelFilter === "enabled"
                      ? "rounded-md bg-[#b8ff1f] px-2 py-1 font-bold text-[#0b0b12]"
                      : "rounded-md px-2 py-1 text-[#b4b4c4] hover:text-[#f4f4f8]"
                  }
                >
                  {AI_SETTINGS_COPY.filterEnabledModels}
                </button>
              </div>
            </div>
          )}
        </div>

        {provider.models.length === 0 ? (
          <p className="mt-3 text-xs text-[#b4b4c4]">
            {AI_SETTINGS_COPY.emptyModels}
          </p>
        ) : filteredModels.length === 0 ? (
          <p className="mt-3 text-xs text-[#b4b4c4]">
            {AI_SETTINGS_COPY.emptyFilteredModels}
          </p>
        ) : (
          <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredModels.map((model) => (
              <label
                key={model.id}
                className={
                  model.isEnabled
                    ? "flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#b8ff1f]/40 bg-[#b8ff1f]/10 px-3 py-2 transition"
                    : "flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#14141d] px-3 py-2 transition hover:border-white/25"
                }
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#f4f4f8]">
                    {model.label}
                  </p>
                  <p className="truncate font-mono text-[10px] text-[#b4b4c4]/75">
                    {model.id}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={model.isEnabled}
                  disabled={isBusy}
                  onChange={() => onToggleModel(model.id)}
                  className="h-3.5 w-3.5 shrink-0 rounded accent-[#b8ff1f]"
                />
              </label>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function AiProvidersSettingsPanel() {
  const {
    providers,
    loading,
    error,
    successMessage,
    busyByProvider,
    reload,
    createProvider,
    updateProvider,
    deleteProvider,
    testConnection,
    syncModels,
    toggleActive,
    revokeApiKey,
    toggleModelEnabled,
  } = useAiProviders();

  const [activeTab, setActiveTab] = useState<ActiveTab>("providers");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] =
    useState<MaskedAiProvider | null>(null);

  const openCreateModal = () => {
    setEditingProvider(null);
    setModalOpen(true);
  };

  const openEditModal = (provider: MaskedAiProvider) => {
    setEditingProvider(provider);
    setModalOpen(true);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#101017] p-6 text-[#f4f4f8] shadow-xl">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#b8ff1f]">
            {AI_SETTINGS_COPY.eyebrow}
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#f4f4f8]">
            {AI_SETTINGS_COPY.title}
          </h2>
          <p className="mt-1 text-xs text-[#b4b4c4]">
            {AI_SETTINGS_COPY.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#0b0b12] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("providers")}
              className={
                activeTab === "providers"
                  ? "rounded-lg bg-[#b8ff1f] px-3 py-1.5 font-bold text-[#0b0b12]"
                  : "rounded-lg px-3 py-1.5 font-medium text-[#b4b4c4] transition hover:text-[#f4f4f8]"
              }
            >
              {AI_SETTINGS_COPY.tabProviders}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("usage")}
              className={
                activeTab === "usage"
                  ? "rounded-lg bg-[#b8ff1f] px-3 py-1.5 font-bold text-[#0b0b12]"
                  : "rounded-lg px-3 py-1.5 font-medium text-[#b4b4c4] transition hover:text-[#f4f4f8]"
              }
            >
              {AI_SETTINGS_COPY.tabUsage}
            </button>
          </div>

          {activeTab === "providers" && (
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-xl bg-[#b8ff1f] px-4 py-2 text-xs font-bold text-[#0b0b12] transition hover:brightness-95"
            >
              {AI_SETTINGS_COPY.addProviderButton}
            </button>
          )}
        </div>
      </div>

      {activeTab === "providers" ? (
        <div className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-950/50 px-4 py-3 text-xs text-rose-200"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void reload()}
                className="rounded-lg border border-rose-400/30 bg-[#0b0b12] px-2.5 py-1 font-semibold text-rose-200 hover:bg-rose-900/40"
              >
                Reintentar
              </button>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200"
            >
              {successMessage}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#14141d] p-8 text-center text-sm text-[#b4b4c4]">
              {AI_SETTINGS_COPY.loading}
            </div>
          ) : providers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#14141d] p-8 text-center">
              <h3 className="text-sm font-bold text-[#f4f4f8]">
                {AI_SETTINGS_COPY.emptyProvidersTitle}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-[#b4b4c4]">
                {AI_SETTINGS_COPY.emptyProvidersDescription}
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 rounded-xl bg-[#b8ff1f] px-4 py-2 text-xs font-bold text-[#0b0b12] transition hover:brightness-95"
              >
                {AI_SETTINGS_COPY.addProviderButton}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {providers.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                  busyAction={busyByProvider[provider.id]}
                  onTest={() => void testConnection(provider.id)}
                  onSync={() => void syncModels(provider.id)}
                  onEdit={() => openEditModal(provider)}
                  onToggleActive={() => void toggleActive(provider)}
                  onRevokeKey={() => void revokeApiKey(provider)}
                  onDelete={() => void deleteProvider(provider.id)}
                  onToggleModel={(modelId) =>
                    void toggleModelEnabled(provider, modelId)
                  }
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5">
          <AiUsageAnalyticsSection />
        </div>
      )}

      {modalOpen && (
        <ProviderFormModal
          key={editingProvider?.id ?? "new"}
          open={modalOpen}
          provider={editingProvider}
          onClose={() => setModalOpen(false)}
          onCreate={async (input) => {
            await createProvider(input);
          }}
          onUpdate={async (providerId, input) => {
            await updateProvider(
              providerId,
              input,
              "Proveedor actualizado correctamente."
            );
          }}
        />
      )}
    </section>
  );
}
