import type { Metadata } from "next";
import "./hub.css";

export const metadata: Metadata = {
  title: "Hub IA | Piso 11",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HubLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="p11-hub min-h-screen bg-slate-50 text-slate-900">
      {children}
    </div>
  );
}
