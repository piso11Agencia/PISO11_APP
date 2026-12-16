"use client";

import { useMemo } from "react";
import {
  PlusIcon,
  TrashIcon,
} from "@/components/brands/BrandWorkspaceIcons";
import {
  CURRENCY_LABELS,
  SERVICE_CURRENCIES,
} from "@/constants/brand-workspace";
import { OTHER_PLAN_VALUE } from "@/constants/dashboard";
import { SERVICE_CONTRACT_ADMIN_FIELDS } from "@/constants/workspace-sheets";
import { calculateServiceTotalsByCurrency } from "@/lib/brands/service-totals";
import type {
  PdfBlockSelection,
  ServiceContractData,
  ServiceContractItem,
  ServiceCurrency,
} from "@/types/brand-workspace";
import type { ServicePlanRecord } from "@/types/service-plans";

interface ServicesContractViewProps {
  serviceContract: ServiceContractData;
  catalogPlans?: ServicePlanRecord[];
  canEdit: boolean;
  selectedPdfBlocks: PdfBlockSelection;
  onTogglePdfBlock: (key: string) => void;
  onUpdateAdminField: (field: string, value: string) => void;
  onAddItem: () => void;
  onUpdateItem: (id: string, patch: Partial<ServiceContractItem>) => void;
  onRemoveItem: (id: string) => void;
}

export function ServicesContractView({
  serviceContract,
  catalogPlans = [],
  canEdit,
  selectedPdfBlocks,
  onTogglePdfBlock,
  onUpdateAdminField,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: ServicesContractViewProps) {
  const totals = useMemo(
    () => calculateServiceTotalsByCurrency(serviceContract.items),
    [serviceContract.items]
  );

  return (
    <div className="space-y-6">
      {/* Ficha Administrativa */}
      <div className="rounded-xl border border-white/10 bg-[#14141d] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <h3 className="text-sm font-semibold text-[#f4f4f8]">
            Ficha Administrativa
          </h3>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]">
            <input
              type="checkbox"
              checked={Boolean(selectedPdfBlocks["servicios-contratados:admin"])}
              onChange={() => onTogglePdfBlock("servicios-contratados:admin")}
              className="h-3.5 w-3.5 rounded border-white/25 bg-[#0b0b12] accent-[#b8ff1f]"
            />
            Incluir en PDF
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {SERVICE_CONTRACT_ADMIN_FIELDS.map((field) => (
            <div key={field} className="space-y-1">
              <label className="block text-xs font-medium text-[#b4b4c4]">
                {field}
              </label>
              <input
                type="text"
                value={serviceContract.adminFields[field] ?? ""}
                onChange={(e) => onUpdateAdminField(field, e.target.value)}
                disabled={!canEdit}
                placeholder={`Ingresar ${field.toLowerCase()}…`}
                className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-3 py-1.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Detalle de Servicios */}
      <div className="rounded-xl border border-white/10 bg-[#14141d] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-sm font-semibold text-[#f4f4f8]">
              Servicios Contratados
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]">
              <input
                type="checkbox"
                checked={Boolean(selectedPdfBlocks["servicios-contratados:items"])}
                onChange={() => onTogglePdfBlock("servicios-contratados:items")}
                className="h-3.5 w-3.5 rounded border-white/25 bg-[#0b0b12] accent-[#b8ff1f]"
              />
              Incluir en PDF
            </label>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={onAddItem}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#b8ff1f]/40 bg-[#b8ff1f]/12 px-3 py-1.5 text-xs font-semibold text-[#b8ff1f] transition hover:bg-[#b8ff1f]/20"
            >
              <PlusIcon />
              Agregar servicio
            </button>
          )}
        </div>

        {serviceContract.items.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#b4b4c4]">
            No hay servicios cargados todavía.
            {canEdit ? " Usá 'Agregar servicio' o importá desde Excel/CSV." : ""}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-[#0b0b12] text-xs font-semibold text-[#b4b4c4]">
                  <th className="px-2.5 py-2">Servicio</th>
                  <th className="w-32 px-2.5 py-2">Período</th>
                  <th className="w-32 px-2.5 py-2">Moneda</th>
                  <th className="w-36 px-2.5 py-2">Importe</th>
                  <th className="px-2.5 py-2">Notas</th>
                  {canEdit && <th className="w-20 px-2.5 py-2 text-right">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {serviceContract.items.map((item) => {
                  const matchedPlan = item.catalogPlanId
                    ? catalogPlans.find((plan) => plan.id === item.catalogPlanId)
                    : undefined;
                  const selectValue =
                    item.catalogPlanId === OTHER_PLAN_VALUE
                      ? OTHER_PLAN_VALUE
                      : matchedPlan
                        ? matchedPlan.id
                        : !item.catalogPlanId && !item.name.trim()
                          ? ""
                          : OTHER_PLAN_VALUE;

                  return (
                    <tr key={item.id} className="align-top">
                      <td className="p-2">
                        <div className="space-y-1.5">
                          <select
                            value={selectValue}
                            onChange={(e) => {
                              const nextValue = e.target.value;
                              if (nextValue === "") {
                                onUpdateItem(item.id, {
                                  catalogPlanId: "",
                                  name: "",
                                });
                                return;
                              }
                              if (nextValue === OTHER_PLAN_VALUE) {
                                onUpdateItem(item.id, {
                                  catalogPlanId: OTHER_PLAN_VALUE,
                                  name:
                                    selectValue === OTHER_PLAN_VALUE
                                      ? item.name
                                      : "",
                                });
                                return;
                              }
                              const selectedPlan = catalogPlans.find(
                                (plan) => plan.id === nextValue
                              );
                              if (!selectedPlan) return;
                              onUpdateItem(item.id, {
                                catalogPlanId: selectedPlan.id,
                                name: selectedPlan.name,
                                period: selectedPlan.suggestedPeriod || item.period,
                                currency:
                                  selectedPlan.suggestedCurrency ||
                                  item.currency,
                                amount: selectedPlan.referencePrice ?? null,
                              });
                            }}
                            disabled={!canEdit}
                            className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-sm text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                          >
                            <option
                              value=""
                              className="bg-[#101017] text-[#b4b4c4]"
                            >
                              Seleccionar servicio…
                            </option>
                            {catalogPlans.map((plan) => (
                              <option
                                key={plan.id}
                                value={plan.id}
                                className="bg-[#101017] text-[#f4f4f8]"
                              >
                                {plan.name}
                              </option>
                            ))}
                            <option
                              value={OTHER_PLAN_VALUE}
                              className="bg-[#101017] text-[#f4f4f8]"
                            >
                              Otros (personalizado)
                            </option>
                          </select>

                          {selectValue === OTHER_PLAN_VALUE && (
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                onUpdateItem(item.id, {
                                  catalogPlanId: OTHER_PLAN_VALUE,
                                  name: e.target.value,
                                })
                              }
                              disabled={!canEdit}
                              placeholder="Nombre del servicio personalizado"
                              className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                            />
                          )}
                        </div>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.period}
                          onChange={(e) =>
                            onUpdateItem(item.id, { period: e.target.value })
                          }
                          disabled={!canEdit}
                          placeholder="Mensual"
                          className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.currency}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              currency: e.target.value as ServiceCurrency,
                            })
                          }
                          disabled={!canEdit}
                          className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2 py-1.5 text-sm text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                        >
                          {SERVICE_CURRENCIES.map((curr) => (
                            <option
                              key={curr}
                              value={curr}
                              className="bg-[#101017] text-[#f4f4f8]"
                            >
                              {CURRENCY_LABELS[curr]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={item.amount ?? ""}
                          placeholder="Opcional"
                          onChange={(e) => {
                            const raw = e.target.value.trim();
                            if (raw === "") {
                              onUpdateItem(item.id, { amount: null });
                              return;
                            }
                            const parsed = Number.parseFloat(raw);
                            if (Number.isFinite(parsed) && parsed >= 0) {
                              onUpdateItem(item.id, { amount: parsed });
                            }
                          }}
                          disabled={!canEdit}
                          className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-right text-sm tabular-nums text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.notes ?? ""}
                          onChange={(e) =>
                            onUpdateItem(item.id, { notes: e.target.value })
                          }
                          disabled={!canEdit}
                          placeholder="Opcional"
                          className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                        />
                      </td>
                      {canEdit && (
                        <td className="p-2 text-right">
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-xs font-medium text-[#ff8fae] transition hover:bg-[#441526]"
                            title="Eliminar servicio"
                          >
                            <TrashIcon />
                            Quitar
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Totales por moneda */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#b4b4c4]">
            Totales por moneda:
          </span>
          {SERVICE_CURRENCIES.map((curr) => (
            <div
              key={curr}
              className="rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-1.5 text-sm font-semibold tabular-nums text-[#b8ff1f]"
            >
              <span className="mr-1.5 text-xs font-medium text-[#b4b4c4]">
                {curr}
              </span>
              {totals[curr].toLocaleString("es-AR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
