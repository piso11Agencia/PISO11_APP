"use client";

import type { User } from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTodayStr } from "@/hooks/useTodayStr";
import { todayStr, addM } from "@/lib/dashboard/calculations";
import { logout, subscribeAuthState } from "@/lib/firebase/auth";
import {
  createEmptyDashboardState,
  subscribeDashboardData,
  type DashboardSnapshotState,
} from "@/lib/firebase/firestore";
import type {
  CampaignRecord,
  ClientRecord,
  ExpenseRecord,
  PaymentRecord,
} from "@/lib/schemas/domain";
import type {
  DashboardContextValue,
  DashboardModalState,
} from "@/types/dashboard";
import type { FxQuoteResponse } from "@/types/fx";
import type { ModuleKey, PermissionMap } from "@/types/rbac";

const INITIAL_MODAL_STATE: DashboardModalState = {
  fichaClientId: null,
  clientForm: null,
  termForm: null,
  paymentForm: null,
  expenseForm: null,
  campaignForm: null,
  fxFormOpen: false,
  confirm: null,
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [data, setData] = useState<DashboardSnapshotState>(() =>
    createEmptyDashboardState()
  );
  const [permissions, setPermissions] = useState<PermissionMap | null>(null);
  const [permissionsLoading, setPermissionsLoading] = useState(false);
  const [fxQuote, setFxQuote] = useState<FxQuoteResponse | null>(null);
  const [fxLoading, setFxLoading] = useState(false);
  const today = useTodayStr();
  const [selectedYm, setSelectedYm] = useState<string | null>(null);
  const ym = selectedYm ?? (today ? today.slice(0, 7) : "");
  const setYm = useCallback((nextYm: string) => {
    setSelectedYm(nextYm);
  }, []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [modal, setModal] = useState<DashboardModalState>(INITIAL_MODAL_STATE);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsubAuth = subscribeAuthState((nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      if (!nextUser) {
        setData(createEmptyDashboardState());
        setModal(INITIAL_MODAL_STATE);
        setPermissions(null);
        setPermissionsLoading(false);
        setFxQuote(null);
        setFxLoading(false);
      }
    });
    return () => unsubAuth();
  }, []);

  const userRef = useRef<User | null>(null);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const fetchPermissions = useCallback(async (activeUser: User) => {
    setPermissionsLoading(true);
    try {
      const idToken = await activeUser.getIdToken();
      const response = await fetch("/api/rbac/me", {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        cache: "no-store",
      });
      if (!response.ok) {
        setPermissions(null);
        return;
      }
      const payload = (await response.json()) as {
        ok?: boolean;
        permissions?: PermissionMap;
      };
      if (payload.ok && payload.permissions) {
        setPermissions(payload.permissions);
      } else {
        setPermissions(null);
      }
    } catch {
      setPermissions(null);
    } finally {
      setPermissionsLoading(false);
    }
  }, []);

  const fetchFxQuote = useCallback(async (activeUser: User, force = false) => {
    setFxLoading(true);
    try {
      const idToken = await activeUser.getIdToken();
      const url = force ? "/api/fx/bna-venta?refresh=1" : "/api/fx/bna-venta";
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        cache: "no-store",
      });
      if (!response.ok) return;
      const payload = (await response.json()) as Partial<FxQuoteResponse>;
      if (payload.ok && typeof payload.rate === "number" && payload.rate > 0) {
        setFxQuote(payload as FxQuoteResponse);
      }
    } catch {
      // Keep previous or Firestore fallback rate if network fails
    } finally {
      setFxLoading(false);
    }
  }, []);

  const userUid = user?.uid ?? null;
  useEffect(() => {
    const activeUser = userRef.current;
    if (!userUid || !activeUser || activeUser.uid !== userUid) return;
    void fetchPermissions(activeUser);
    void fetchFxQuote(activeUser, false);
    const unsubData = subscribeDashboardData(activeUser, (nextState) => {
      setData(nextState);
    });
    return () => unsubData();
  }, [userUid, fetchPermissions, fetchFxQuote]);

  const refreshPermissions = useCallback(async () => {
    const activeUser = userRef.current;
    if (!activeUser) return;
    await fetchPermissions(activeUser);
  }, [fetchPermissions]);

  const refreshFx = useCallback(
    async (force = false) => {
      const activeUser = userRef.current;
      if (!activeUser) return;
      await fetchFxQuote(activeUser, force);
    },
    [fetchFxQuote]
  );

  const effectiveData = useMemo<DashboardSnapshotState>(() => {
    const effectiveRate = fxQuote?.rate ?? data.settings.usdRate;
    if (effectiveRate === data.settings.usdRate) return data;
    return {
      ...data,
      settings: {
        ...data.settings,
        usdRate: effectiveRate,
      },
    };
  }, [data, fxQuote]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const closeFormModal = useCallback(() => {
    setModal((prev) => ({
      ...prev,
      clientForm: null,
      termForm: null,
      paymentForm: null,
      expenseForm: null,
      campaignForm: null,
      fxFormOpen: false,
    }));
  }, []);

  const closeConfirm = useCallback(() => {
    setModal((prev) => ({ ...prev, confirm: null }));
  }, []);

  const closeFicha = useCallback(() => {
    setModal((prev) => ({ ...prev, fichaClientId: null }));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (modal.confirm) {
        closeConfirm();
      } else if (
        modal.clientForm ||
        modal.termForm ||
        modal.paymentForm ||
        modal.expenseForm ||
        modal.campaignForm ||
        modal.fxFormOpen
      ) {
        closeFormModal();
      } else if (modal.fichaClientId) {
        closeFicha();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, closeConfirm, closeFormModal, closeFicha]);

  const goToPreviousMonth = useCallback(() => {
    setSelectedYm((current) => {
      const base = current ?? todayStr().slice(0, 7);
      return addM(base, -1);
    });
  }, []);

  const goToNextMonth = useCallback(() => {
    setSelectedYm((current) => {
      const base = current ?? todayStr().slice(0, 7);
      return addM(base, 1);
    });
  }, []);

  const resetMonth = useCallback(() => {
    setSelectedYm(todayStr().slice(0, 7));
  }, []);

  const openFicha = useCallback((clientId: string) => {
    setModal((prev) => ({ ...prev, fichaClientId: clientId }));
  }, []);

  const openClientForm = useCallback((client?: ClientRecord) => {
    setModal((prev) => ({ ...prev, clientForm: { client } }));
  }, []);

  const openTermForm = useCallback((clientId: string) => {
    setModal((prev) => ({ ...prev, termForm: { clientId } }));
  }, []);

  const openPaymentForm = useCallback(
    (opts?: { clientId?: string; payment?: PaymentRecord }) => {
      setModal((prev) => ({ ...prev, paymentForm: opts ?? {} }));
    },
    []
  );

  const openExpenseForm = useCallback((expense?: ExpenseRecord) => {
    setModal((prev) => ({ ...prev, expenseForm: { expense } }));
  }, []);

  const openCampaignForm = useCallback(
    (opts?: { clientId?: string; campaign?: CampaignRecord }) => {
      setModal((prev) => ({ ...prev, campaignForm: opts ?? {} }));
    },
    []
  );

  const openFxForm = useCallback(() => {
    setModal((prev) => ({ ...prev, fxFormOpen: true }));
  }, []);

  const askConfirm = useCallback(
    (
      message: string,
      onConfirm: () => Promise<void> | void,
      confirmLabel = "Eliminar"
    ) => {
      setModal((prev) => ({
        ...prev,
        confirm: { message, onConfirm, confirmLabel },
      }));
    },
    []
  );

  const handleSignOut = async () => {
    await logout();
  };

  const role = data.access?.role ?? null;
  const isAdmin = role === "SUPERADMIN";
  const isCollaborator = role !== null && role !== "SUPERADMIN";

  const canView = useCallback(
    (moduleKey: ModuleKey) => {
      if (role === "SUPERADMIN") return true;
      return Boolean(permissions?.[moduleKey]?.canView);
    },
    [role, permissions]
  );

  const canEdit = useCallback(
    (moduleKey: ModuleKey) => {
      if (role === "SUPERADMIN") return true;
      return Boolean(permissions?.[moduleKey]?.canEdit);
    },
    [role, permissions]
  );

  return (
    <DashboardContext.Provider
      value={{
        user,
        authLoading,
        data: effectiveData,
        role,
        isAdmin,
        isCollaborator,
        permissions,
        permissionsLoading,
        canView,
        canEdit,
        refreshPermissions,
        fxQuote,
        fxLoading,
        refreshFx,
        ym,
        setYm,
        goToPreviousMonth,
        goToNextMonth,
        resetMonth,
        toastMessage,
        showToast,
        modal,
        openFicha,
        closeFicha,
        openClientForm,
        openTermForm,
        openPaymentForm,
        openExpenseForm,
        openCampaignForm,
        openFxForm,
        closeFormModal,
        askConfirm,
        closeConfirm,
        signOut: handleSignOut,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard debe usarse dentro de DashboardProvider.");
  }
  return ctx;
}
