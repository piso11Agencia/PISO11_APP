import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#07070B",
        color: "#F4F4F8",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "24px",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: 460 }}>
        <p
          style={{
            color: "#B8FF1F",
            fontWeight: 800,
            fontSize: "0.8rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Error 404
        </p>
        <h1
          style={{
            fontSize: "clamp(2rem, 5vw, 3.2rem)",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            margin: "0 0 14px",
          }}
        >
          Página no encontrada
        </h1>
        <p style={{ color: "#B4B4C4", margin: "0 0 28px", lineHeight: 1.55 }}>
          La ruta que buscás no existe o fue movida.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 50,
            padding: "0 26px",
            borderRadius: 999,
            background: "#B8FF1F",
            color: "#0B0B12",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Volver al inicio →
        </Link>
      </div>
    </main>
  );
}
