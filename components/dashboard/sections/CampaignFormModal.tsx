"use client";

import { useCampaignForm } from "@/hooks/useDashboardForms";
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_PLATFORMS,
  CURRENCIES,
  type CampaignInput,
  type CampaignRecord,
  type Currency,
} from "@/lib/schemas/domain";

interface CampaignFormModalProps {
  clientId?: string;
  campaign?: CampaignRecord;
}

export function CampaignFormModal({
  clientId,
  campaign,
}: CampaignFormModalProps) {
  const {
    isEdit,
    sortedClients,
    clientId: selectedClientId,
    setClientId,
    name,
    setName,
    platform,
    setPlatform,
    channel,
    setChannel,
    date,
    setDate,
    currency,
    setCurrency,
    spend,
    setSpend,
    revenue,
    setRevenue,
    leads,
    setLeads,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  } = useCampaignForm({ clientId, campaign });

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) closeFormModal();
      }}
    >
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
      >
        <h3>
          {isEdit ? "Editar campaña" : "Registrar resultado de campaña"}
        </h3>

        <div className="fgrid">
          <label className="fld full">
            <span>Cliente</span>
            <select
              value={selectedClientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              {sortedClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="fld full">
            <span>Campaña</span>
            <input
              placeholder="Ej: Ventas noviembre - conjunto 1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label className="fld">
            <span>Plataforma</span>
            <select
              value={platform}
              onChange={(e) =>
                setPlatform(e.target.value as CampaignInput["platform"])
              }
            >
              {CAMPAIGN_PLATFORMS.map((pl) => (
                <option key={pl} value={pl}>
                  {pl}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Canal donde llegan las consultas</span>
            <select
              value={channel}
              onChange={(e) =>
                setChannel(e.target.value as CampaignInput["channel"])
              }
            >
              {CAMPAIGN_CHANNELS.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Fecha del reporte</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="fld">
            <span>Moneda</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
            >
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Inversión del cliente en publicidad</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={spend}
              onChange={(e) => setSpend(e.target.value)}
              required
            />
            <small>
              Lo paga el cliente directo a la plataforma. No cuenta como gasto
              de la agencia.
            </small>
          </label>

          <label className="fld">
            <span>Ventas generadas</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
              required
            />
            <small>Lo que facturó el cliente gracias a la campaña.</small>
          </label>

          <label className="fld">
            <span>Consultas o leads</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={leads}
              onChange={(e) => setLeads(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Nota</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}

        <div className="actions">
          {isEdit && (
            <button
              type="button"
              className="btn danger spacer"
              onClick={handleDelete}
              disabled={saving}
            >
              Eliminar
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={closeFormModal}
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
