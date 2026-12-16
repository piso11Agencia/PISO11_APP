"use client";

import { useMemo, useState } from "react";
import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { ServicePlanFormModal } from "@/components/dashboard/sections/ServicePlanFormModal";
import { useServicePlans } from "@/hooks/useServicePlans";
import { fmt } from "@/lib/dashboard/calculations";
import { SERVICE_PLAN_CATEGORIES } from "@/lib/schemas/service-plans";
import type { ServicePlanInput, ServicePlanRecord } from "@/types/service-plans";

type StatusFilter = "todos" | "activos" | "inactivos";

function formatReferencePrice(plan: ServicePlanRecord): string {
  if (plan.referencePrice == null) return "Sin precio base";
  if (plan.suggestedCurrency === "EUR") {
    return `€ ${plan.referencePrice.toLocaleString("es-AR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  }
  return fmt(plan.referencePrice, plan.suggestedCurrency);
}

export function PlanesSection() {
  const { canEdit, askConfirm, showToast } = useDashboard();
  const canEditPlans = canEdit("planes");
  const {
    plans,
    loading,
    error,
    reload,
    createPlan,
    updatePlan,
    togglePlanActive,
    deletePlan,
  } = useServicePlans();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("todas");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ServicePlanRecord | null>(null);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>(SERVICE_PLAN_CATEGORIES);
    for (const plan of plans) {
      if (plan.category) set.add(plan.category);
    }
    return Array.from(set);
  }, [plans]);

  const filteredPlans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plans.filter((plan) => {
      if (statusFilter === "activos" && !plan.active) return false;
      if (statusFilter === "inactivos" && plan.active) return false;
      if (categoryFilter !== "todas" && plan.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        plan.name.toLowerCase().includes(q) ||
        plan.category.toLowerCase().includes(q) ||
        (plan.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [plans, query, categoryFilter, statusFilter]);

  const activeCount = useMemo(
    () => plans.filter((plan) => plan.active).length,
    [plans]
  );

  const handleOpenCreate = () => {
    setEditingPlan(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (plan: ServicePlanRecord) => {
    setEditingPlan(plan);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingPlan(null);
  };

  const handleSubmitModal = async (
    input: ServicePlanInput,
    planId?: string
  ) => {
    if (planId) {
      await updatePlan(planId, input);
      showToast("Plan actualizado");
    } else {
      await createPlan(input);
      showToast("Plan creado");
    }
  };

  const handleToggleActive = async (plan: ServicePlanRecord) => {
    setBusyPlanId(plan.id);
    try {
      await togglePlanActive(plan);
      showToast(plan.active ? "Plan desactivado" : "Plan activado");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el estado del plan."
      );
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleDelete = (plan: ServicePlanRecord) => {
    askConfirm(
      `¿Eliminar "${plan.name}" del catálogo? Los clientes existentes conservarán su historial.`,
      async () => {
        setBusyPlanId(plan.id);
        try {
          await deletePlan(plan.id);
          showToast("Plan eliminado");
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : "No se pudo eliminar el plan."
          );
        } finally {
          setBusyPlanId(null);
        }
      }
    );
  };

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Planes y Servicios</h2>
        <div className="btns">
          <button
            type="button"
            className="btn"
            onClick={() => void reload()}
            disabled={loading}
          >
            Actualizar
          </button>
          {canEditPlans && (
            <button
              type="button"
              className="btn pri"
              onClick={handleOpenCreate}
            >
              + Nuevo plan
            </button>
          )}
        </div>
      </div>

      <section className="card">
        <div className="fgrid">
          <label className="fld">
            <span>Buscar</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nombre, categoría o notas"
            />
          </label>

          <label className="fld">
            <span>Categoría</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="todas">Todas las categorías</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="chips">
          {(
            [
              { key: "todos", label: `Todos (${plans.length})` },
              { key: "activos", label: `Activos (${activeCount})` },
              {
                key: "inactivos",
                label: `Inactivos (${plans.length - activeCount})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              className="chipbtn"
              aria-pressed={statusFilter === item.key}
              onClick={() => setStatusFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty">Cargando catálogo de planes y servicios…</div>
        ) : filteredPlans.length ? (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Plan / Servicio</th>
                  <th>Categoría</th>
                  <th>Período sugerido</th>
                  <th>Moneda</th>
                  <th className="r">Precio referencia</th>
                  <th>Estado</th>
                  {canEditPlans && <th className="r">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {filteredPlans.map((plan) => {
                  const isBusy = busyPlanId === plan.id;
                  return (
                    <tr key={plan.id}>
                      <td>
                        <strong>{plan.name}</strong>
                        {plan.notes && (
                          <div
                            style={{
                              fontSize: 12.5,
                              color: "var(--muted)",
                              marginTop: 2,
                            }}
                          >
                            {plan.notes}
                          </div>
                        )}
                      </td>
                      <td>{plan.category}</td>
                      <td>{plan.suggestedPeriod || "—"}</td>
                      <td>{plan.suggestedCurrency}</td>
                      <td className="r tabnum">
                        {formatReferencePrice(plan)}
                      </td>
                      <td>
                        <span
                          className={`pill ${plan.active ? "p-ok" : "p-out"}`}
                        >
                          {plan.active ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      {canEditPlans && (
                        <td className="r table-actions-cell">
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn sm"
                              disabled={isBusy}
                              onClick={() => handleOpenEdit(plan)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn sm"
                              disabled={isBusy}
                              onClick={() => void handleToggleActive(plan)}
                            >
                              {plan.active ? "Desactivar" : "Activar"}
                            </button>
                            <button
                              type="button"
                              className="btn sm danger"
                              disabled={isBusy}
                              onClick={() => handleDelete(plan)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            {plans.length
              ? "No hay planes que coincidan con los filtros."
              : canEditPlans
                ? "Todavía no hay planes cargados. Creá el primero con + Nuevo plan."
                : "Todavía no hay planes cargados en el catálogo."}
          </div>
        )}
      </section>

      {modalOpen && (
        <ServicePlanFormModal
          plan={editingPlan}
          onClose={handleCloseModal}
          onSubmit={handleSubmitModal}
        />
      )}
    </>
  );
}
