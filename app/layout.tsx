import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "PISO 11",
  description: "Agencia de marketing digital y gestión PISO 11.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
