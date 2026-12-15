import type { ReactNode } from "react";
import type { ClientRecord } from "@/lib/schemas/domain";
import type { UserProfileRecord, UserRole } from "@/types/auth";

export type AdminNavKey =
  | "hub"
  | "clientes"
  | "cobros"
  | "gastos"
  | "campanas"
  | "colaboradores"
  | "configuracion";

export interface AdminNavItem {
  key: AdminNavKey;
  href: string;
  label: string;
}

export interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
  userEmail: string | null;
  onSignOut: () => void;
}

export interface AdminShellProps {
  children: ReactNode;
}

export interface CreateCollaboratorModalProps {
  open: boolean;
  clients: ClientRecord[];
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    assignedClientIds: string[];
  }) => Promise<void>;
}

export interface EditCollaboratorModalProps {
  user: UserProfileRecord | null;
  clients: ClientRecord[];
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    assignedClientIds: string[];
  }) => Promise<void>;
}

export interface ClientWorkspaceModalProps {
  open: boolean;
  clientId: string;
  onClose: () => void;
}
