import Link from "next/link";

interface AdminOnlyNoticeProps {
  title?: string;
  description?: string;
  fallbackHref?: string;
}

export function AdminOnlyNotice({
  title = "Acceso restringido",
  description = "No tenés permisos para visualizar esta sección.",
  fallbackHref = "/gestion",
}: AdminOnlyNoticeProps) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <p style={{ margin: 0, color: "var(--muted)" }}>{description}</p>
      <div className="btns">
        <Link className="btn pri" href={fallbackHref}>
          Volver a Inicio
        </Link>
      </div>
    </section>
  );
}
