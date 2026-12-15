import { useDashboard } from "@/components/dashboard/DashboardProvider";

export function DashboardBanner() {
  const { data } = useDashboard();

  if (data.error) {
    return (
      <div className="note bad">
        No se pudieron leer los datos ({data.error}). Recargá la página.
      </div>
    );
  }

  const allLoaded =
    data.loaded.clients &&
    data.loaded.payments &&
    data.loaded.expenses &&
    data.loaded.campaigns;

  if (!allLoaded) {
    return (
      <div className="note">
        Cargando datos…
        {data.slow
          ? " Está tardando más de lo normal; revisá tu conexión."
          : ""}
      </div>
    );
  }

  return null;
}
