"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BrandWorkspaceEditor } from "@/components/brands/BrandWorkspaceEditor";
import { SparklesIcon } from "@/components/brands/BrandWorkspaceIcons";
import { DashboardBanner } from "@/components/dashboard/DashboardBanner";

export function BrandWorkspaceSection() {
  const params = useParams<{ clientId: string }>();
  const clientId = typeof params?.clientId === "string" ? params.clientId : "";

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Workspace de marca</h2>
        <div className="btns">
          <Link
            className="btn sm"
            href="/gestion/marcas"
            style={{
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            ← Volver a Marcas
          </Link>
          {clientId && (
            <Link
              className="btn sm pri"
              href={`/gestion/chat?clientId=${clientId}`}
              style={{
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <SparklesIcon className="h-3.5 w-3.5" />
              Abrir Chat IA
            </Link>
          )}
        </div>
      </div>

      {clientId ? (
        <BrandWorkspaceEditor clientId={clientId} />
      ) : (
        <section className="card">
          <div className="empty">Identificador de marca inválido.</div>
        </section>
      )}
    </>
  );
}
