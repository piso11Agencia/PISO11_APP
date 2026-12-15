import type { Metadata } from "next";
import "@/app/(dashboard)/dashboard.css";
import { AdminShell } from "@/components/admin/AdminShell";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardProvider } from "@/components/dashboard/DashboardProvider";

export const metadata: Metadata = {
  title: "Admin | Piso 11",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="p11-dash">
      <DashboardProvider>
        <RoleGuard requiredRole="SUPERADMIN">
          <AdminShell>{children}</AdminShell>
        </RoleGuard>
      </DashboardProvider>
    </div>
  );
}
