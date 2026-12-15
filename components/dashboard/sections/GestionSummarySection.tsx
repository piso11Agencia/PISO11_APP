import type { DashboardSnapshotState } from "@/lib/firebase/firestore";
import type { DashboardMetricCardItem } from "@/types/dashboard";

interface GestionSummarySectionProps {
  email: string | null;
  data: DashboardSnapshotState;
}

export function GestionSummarySection({
  email,
  data,
}: GestionSummarySectionProps) {
  const metrics: DashboardMetricCardItem[] = [
    {
      id: "clients",
      label: "Clientes",
      value: data.loaded.clients ? data.clients.length : "…",
    },
    {
      id: "payments",
      label: "Cobros",
      value: data.loaded.payments ? data.payments.length : "…",
    },
    {
      id: "expenses",
      label: "Gastos",
      value: data.loaded.expenses ? data.expenses.length : "…",
    },
    {
      id: "campaigns",
      label: "Campañas",
      value: data.loaded.campaigns ? data.campaigns.length : "…",
    },
  ];

  return (
    <>
      <div className="head">
        <h2>Inicio</h2>
      </div>
      <div className="card">
        <h3>Resumen en tiempo real</h3>
        <p style={{ margin: 0, color: "var(--muted)" }}>
          Sesión iniciada como <strong>{email}</strong>.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 10,
          }}
        >
          {metrics.map((metric) => (
            <div key={metric.id} className="card">
              <small style={{ color: "var(--muted)" }}>{metric.label}</small>
              <b className="num" style={{ fontSize: 21 }}>
                {metric.value}
              </b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
