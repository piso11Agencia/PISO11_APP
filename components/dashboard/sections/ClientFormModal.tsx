"use client";

import { OTHER_PLAN_VALUE, WEEKDAY_OPTIONS } from "@/constants/dashboard";
import { useClientForm } from "@/hooks/useDashboardForms";
import { CICLOS, ESTADOS } from "@/lib/dashboard/calculations";
import {
  CLIENT_ORIGINS,
  CLIENT_STATUSES,
  CURRENCIES,
  CYCLES,
  type ClientRecord,
  type ClientStatus,
  type Currency,
  type Cycle,
} from "@/lib/schemas/domain";

interface ClientFormModalProps {
  client?: ClientRecord;
}

export function ClientFormModal({ client }: ClientFormModalProps) {
  const {
    isCreate,
    name,
    setName,
    contact,
    setContact,
    email,
    setEmail,
    phone,
    setPhone,
    origin,
    setOrigin,
    status,
    setStatus,
    currency,
    setCurrency,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    payDay,
    setPayDay,
    payWeekday,
    setPayWeekday,
    fee,
    setFee,
    cycle,
    setCycle,
    planId,
    planCustomDetail,
    setPlanCustomDetail,
    handlePlanChange,
    activePlans,
    inactiveSelectedPlan,
    plansLoading,
    services,
    setServices,
    agreementUrl,
    setAgreementUrl,
    notes,
    setNotes,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  } = useClientForm(client);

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
        <h3>{isCreate ? "Nuevo cliente" : "Editar cliente"}</h3>

        <div className="fgrid">
          <label className="fld full">
            <span>Nombre del cliente</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label className="fld">
            <span>Contacto (persona)</span>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Teléfono / WhatsApp</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="fld">
            <span>Email</span>
            <input
              type="email"
              placeholder="Opcional · para bienvenida por correo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Cómo llegó el cliente</span>
            <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
              <option value="">Sin dato</option>
              {CLIENT_ORIGINS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Estado</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ClientStatus)}
            >
              {CLIENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {ESTADOS[st]}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Moneda del acuerdo</span>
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
            <span>Fecha de alta</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Fecha de baja (si sale o pausa)</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Día del mes que cobra</span>
            <input
              type="number"
              inputMode="decimal"
              placeholder="ej: 5"
              value={payDay}
              onChange={(e) => setPayDay(e.target.value)}
            />
            <small>Para mensual y quincenal.</small>
          </label>

          <label className="fld">
            <span>Día de la semana que cobra</span>
            <select
              value={payWeekday}
              onChange={(e) =>
                setPayWeekday(
                  e.target.value as
                    | ""
                    | "0"
                    | "1"
                    | "2"
                    | "3"
                    | "4"
                    | "5"
                    | "6"
                )
              }
            >
              {WEEKDAY_OPTIONS.map((w) => (
                <option key={w.label} value={w.value}>
                  {w.label}
                </option>
              ))}
            </select>
            <small>Para acuerdos semanales.</small>
          </label>

          {isCreate && (
            <>
              <label className="fld">
                <span>Valor del acuerdo</span>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  required
                />
                <small>Por cada cobro (mes, quincena o semana).</small>
              </label>

              <label className="fld">
                <span>Frecuencia de cobro</span>
                <select
                  value={cycle}
                  onChange={(e) => setCycle(e.target.value as Cycle)}
                >
                  {CYCLES.map((cy) => (
                    <option key={cy} value={cy}>
                      {CICLOS[cy].l}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <label className="fld full">
            <span>Plan / Servicio</span>
            <select
              value={planId}
              onChange={(e) => handlePlanChange(e.target.value)}
            >
              <option value="">
                {plansLoading ? "Cargando planes…" : "Sin plan asignado"}
              </option>
              {activePlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} · {plan.category}
                </option>
              ))}
              {inactiveSelectedPlan && (
                <option value={inactiveSelectedPlan.id}>
                  {inactiveSelectedPlan.label}
                </option>
              )}
              <option value={OTHER_PLAN_VALUE}>
                Otros (acuerdo especial / canje / intercambio)
              </option>
            </select>
          </label>

          {planId === OTHER_PLAN_VALUE && (
            <label className="fld full">
              <span>
                Detalle personalizado (acuerdo especial / canje / intercambio)
              </span>
              <textarea
                rows={2}
                placeholder="Ej: canje por producto, acuerdo híbrido o servicio a medida"
                value={planCustomDetail}
                onChange={(e) => setPlanCustomDetail(e.target.value)}
              />
            </label>
          )}

          <label className="fld full">
            <span>Qué incluye el acuerdo</span>
            <textarea
              rows={3}
              placeholder="Ej: gestión de Meta Ads, 8 posteos por mes, reporte mensual"
              value={services}
              onChange={(e) => setServices(e.target.value)}
            />
          </label>

          <label className="fld full">
            <span>Link al acuerdo firmado (PDF en Drive)</span>
            <input
              placeholder="https://drive.google.com/..."
              value={agreementUrl}
              onChange={(e) => setAgreementUrl(e.target.value)}
            />
            <small>
              Subí el PDF a tu Drive, copiá el link para compartir y pegalo acá.
            </small>
          </label>

          <label className="fld full">
            <span>Notas internas</span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </div>

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}

        <div className="actions">
          {!isCreate && (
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
