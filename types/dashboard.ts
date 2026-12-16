import type { User } from "firebase/auth";
import type { ReactNode } from "react";
import type { DashboardSnapshotState } from "@/lib/firebase/firestore";
import type {
  CampaignRecord,
  ClientRecord,
  ExpenseRecord,
  PaymentRecord,
} from "@/lib/schemas/domain";
import type { UserRole } from "@/types/auth";
import type { FxQuoteResponse } from "@/types/fx";
import type { ModuleKey, PermissionMap } from "@/types/rbac";

export type DashboardTabKey =
  | "inicio"
  | "clientes"
  | "marcas"
  | "planes"
  | "chat"
  | "cobros"
  | "gastos"
  | "campanas"
  | "calendario"
  | "proyeccion"
  | "informe"
  | "ia"
  | "usuarios"
  | "roles";

export interface DashboardTabItem {
  key: DashboardTabKey;
  href: string;
  label: string;
  moduleKey: ModuleKey;
  adminOnly?: boolean;
}

export type InicioFilterKey = "todos" | "pend" | "ok" | "nuevo";

export type ReportPresetKey = "mes" | "ant" | "3m" | "anio";

export interface DashboardAuthHandler {
  signIn: (email: string, password: string) => Promise<unknown>;
  resetPassword?: (email: string) => Promise<unknown>;
}

export interface LoginFormProps {
  authHandler?: DashboardAuthHandler;
  onSuccess?: () => void;
}

export interface DashboardShellProps {
  children: ReactNode;
}

export interface ConfirmModalState {
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void> | void;
}

export interface DashboardModalState {
  fichaClientId: string | null;
  clientForm: { client?: ClientRecord } | null;
  termForm: { clientId: string } | null;
  paymentForm: { clientId?: string; payment?: PaymentRecord } | null;
  expenseForm: { expense?: ExpenseRecord } | null;
  campaignForm: { clientId?: string; campaign?: CampaignRecord } | null;
  fxFormOpen: boolean;
  confirm: ConfirmModalState | null;
}

export interface DashboardContextValue {
  user: User | null;
  authLoading: boolean;
  data: DashboardSnapshotState;
  role: UserRole | null;
  isAdmin: boolean;
  isCollaborator: boolean;
  permissions: PermissionMap | null;
  permissionsLoading: boolean;
  canView: (moduleKey: ModuleKey) => boolean;
  canEdit: (moduleKey: ModuleKey) => boolean;
  refreshPermissions: () => Promise<void>;
  fxQuote: FxQuoteResponse | null;
  fxLoading: boolean;
  refreshFx: (force?: boolean) => Promise<void>;
  ym: string;
  setYm: (ym: string) => void;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  resetMonth: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  modal: DashboardModalState;
  openFicha: (clientId: string) => void;
  closeFicha: () => void;
  openClientForm: (client?: ClientRecord) => void;
  openTermForm: (clientId: string) => void;
  openPaymentForm: (opts?: {
    clientId?: string;
    payment?: PaymentRecord;
  }) => void;
  openExpenseForm: (expense?: ExpenseRecord) => void;
  openCampaignForm: (opts?: {
    clientId?: string;
    campaign?: CampaignRecord;
  }) => void;
  openFxForm: () => void;
  closeFormModal: () => void;
  askConfirm: (
    message: string,
    onConfirm: () => Promise<void> | void,
    confirmLabel?: string
  ) => void;
  closeConfirm: () => void;
  signOut: () => Promise<void>;
}

export interface DashboardMetricCardItem {
  id: string;
  label: string;
  value: number | string;
}

export interface HBarItem {
  l: string;
  v: number;
}


export interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface DashboardSidebarProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
  visibleTabs: DashboardTabItem[];
  pendingPaymentsCount: number;
  userEmail: string | null;
  roleLabel: string;
  onSignOut: () => void;
}


export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}
