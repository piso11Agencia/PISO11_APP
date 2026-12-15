"use client";

import { ConfirmModal } from "@/components/dashboard/ConfirmModal";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { CampaignFormModal } from "@/components/dashboard/sections/CampaignFormModal";
import { ClientFichaModal } from "@/components/dashboard/sections/ClientFichaModal";
import { ClientFormModal } from "@/components/dashboard/sections/ClientFormModal";
import { ExpenseFormModal } from "@/components/dashboard/sections/ExpenseFormModal";
import { FxRateModal } from "@/components/dashboard/sections/FxRateModal";
import { PaymentFormModal } from "@/components/dashboard/sections/PaymentFormModal";
import { TermFormModal } from "@/components/dashboard/sections/TermFormModal";

export function DashboardModals() {
  const { modal, toastMessage } = useDashboard();

  return (
    <>
      {modal.fichaClientId && <ClientFichaModal />}

      {modal.clientForm && (
        <ClientFormModal client={modal.clientForm.client} />
      )}

      {modal.termForm && <TermFormModal clientId={modal.termForm.clientId} />}

      {modal.paymentForm && (
        <PaymentFormModal
          clientId={modal.paymentForm.clientId}
          payment={modal.paymentForm.payment}
        />
      )}

      {modal.expenseForm && (
        <ExpenseFormModal expense={modal.expenseForm.expense} />
      )}

      {modal.campaignForm && (
        <CampaignFormModal
          clientId={modal.campaignForm.clientId}
          campaign={modal.campaignForm.campaign}
        />
      )}

      {modal.fxFormOpen && <FxRateModal />}

      {modal.confirm && <ConfirmModal />}

      <div
        id="toast"
        className={`toast${toastMessage ? " show" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toastMessage ?? ""}
      </div>
    </>
  );
}
