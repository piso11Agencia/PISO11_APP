import type { Metadata } from "next";
import { DashboardProvider } from "@/components/dashboard/DashboardProvider";
import "./dashboard.css";

export const metadata: Metadata = {
  title: "Gestión Piso 11",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="p11-dash">
      <DashboardProvider>{children}</DashboardProvider>
    </div>
  );
}
