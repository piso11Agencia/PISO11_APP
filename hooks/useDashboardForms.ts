"use client";

import { useState, type FormEvent } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { OTHER_PLAN_VALUE } from "@/constants/dashboard";
import { useServicePlans } from "@/hooks/useServicePlans";
import { stOf, termAt, termsOf, todayStr, ymEnd } from "@/lib/dashboard/calculations";
import {
  addClientTerm,
  createClientWithInitialTerm,
  deleteCampaign,
  deleteClient,
  deleteExpense,
  deletePayment,
  saveCampaign,
  saveClient,
  saveExpense,
  savePayment,
} from "@/lib/firebase/firestore";
import { getFirebaseAuth } from "@/lib/firebase/client";
import {
  campaignInputSchema,
  clientInputSchema,
  clientTermSchema,
  expenseInputSchema,
  paymentInputSchema,
  type CampaignRecord,
  type ClientRecord,
  type Cycle,
  type ExpenseRecord,
  type PaymentRecord,
} from "@/lib/schemas/domain";
import { updateFxSettingsSchema } from "@/lib/schemas/fx";

export function useFxRateForm() {
  const {
    user,
    data,
    isAdmin,
    fxQuote,
    fxLoading,
    refreshFx,
    showToast,
    closeFormModal,
  } = useDashboard();
  const currentRate = fxQuote?.rate ?? data.settings.usdRate;
  const [usdRate, setUsdRate] = useState(String(currentRate));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleRefreshBna = async () => {
    setError(null);
    await refreshFx(true);
    showToast("Cotización BNA actualizada");
  };

  const sendFxModeUpdate = async (body: {
    fxMode: "auto_bna" | "manual";
    usdRate?: number;
  }) => {
    if (!user) {
      throw new Error("Sesión no disponible.");
    }
    const idToken = await user.getIdToken();
    const response = await fetch("/api/fx/bna-venta", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    });
    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
    } | null;
    if (!response.ok || !json?.ok) {
      throw new Error(json?.error ?? "No se pudo actualizar la cotización.");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setError(null);
    const parsed = updateFxSettingsSchema.safeParse({
      fxMode: "manual",
      usdRate: Number(usdRate),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Cotización inválida.");
      return;
    }
    setSaving(true);
    try {
      await sendFxModeUpdate({
        fxMode: "manual",
        usdRate: parsed.data.usdRate,
      });
      await refreshFx(false);
      showToast("Contingencia manual activada");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar la cotización."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchToAutoBna = async () => {
    if (!isAdmin) return;
    setError(null);
    setSaving(true);
    try {
      await sendFxModeUpdate({ fxMode: "auto_bna" });
      await refreshFx(true);
      showToast("Modo automático BNA Venta activado");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo reactivar BNA automático."
      );
    } finally {
      setSaving(false);
    }
  };

  return {
    usdRate,
    setUsdRate,
    currentRate,
    fxQuote,
    fxLoading,
    isAdmin,
    error,
    saving,
    handleRefreshBna,
    handleSubmit,
    handleSwitchToAutoBna,
    closeFormModal,
  };
}

export function useClientForm(client?: ClientRecord) {
  const { showToast, closeFormModal, closeFicha, openFicha, askConfirm } =
    useDashboard();
  const { plans, activePlans, loading: plansLoading } = useServicePlans();
  const isCreate = !client;

  const [name, setName] = useState(client?.name ?? "");
  const [contact, setContact] = useState(client?.contact ?? "");
  const [email, setEmail] = useState(client?.email ?? "");
  const [phone, setPhone] = useState(client?.phone ?? "");
  const [origin, setOrigin] = useState<string>(client?.origin ?? "");
  const [status, setStatus] = useState(client?.status ?? "nuevo");
  const [currency, setCurrency] = useState(client?.currency ?? "ARS");
  const [startDate, setStartDate] = useState(
    client?.startDate ?? (isCreate ? todayStr() : "")
  );
  const [endDate, setEndDate] = useState(client?.endDate ?? "");
  const [payDay, setPayDay] = useState(
    client?.payDay !== undefined && client?.payDay !== ""
      ? String(client.payDay)
      : ""
  );
  const [payWeekday, setPayWeekday] = useState<
    "" | "0" | "1" | "2" | "3" | "4" | "5" | "6"
  >(client?.payWeekday ?? "");
  const [fee, setFee] = useState("");
  const [cycle, setCycle] = useState<Cycle>("mensual");
  const [planId, setPlanId] = useState(client?.planId ?? "");
  const [planName, setPlanName] = useState(client?.planName ?? "");
  const [planCustomDetail, setPlanCustomDetail] = useState(
    client?.planCustomDetail ?? ""
  );
  const [services, setServices] = useState(client?.services ?? "");
  const [agreementUrl, setAgreementUrl] = useState(client?.agreementUrl ?? "");
  const [notes, setNotes] = useState(client?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const inactiveSelectedPlan = (() => {
    if (!planId || planId === OTHER_PLAN_VALUE) return null;
    if (activePlans.some((p) => p.id === planId)) return null;
    const found = plans.find((p) => p.id === planId);
    if (found) {
      return { id: found.id, label: `${found.name} (Inactivo)` };
    }
    return {
      id: planId,
      label: planName
        ? `${planName}${plansLoading ? "" : " (No disponible)"}`
        : planId,
    };
  })();

  const handlePlanChange = (nextPlanId: string) => {
    if (nextPlanId === "") {
      setPlanId("");
      setPlanName("");
      setPlanCustomDetail("");
      return;
    }
    if (nextPlanId === OTHER_PLAN_VALUE) {
      setPlanId(OTHER_PLAN_VALUE);
      setPlanName("Otros");
      return;
    }
    const selected = plans.find((p) => p.id === nextPlanId);
    if (!selected) return;

    setPlanId(selected.id);
    setPlanName(selected.name);
    setPlanCustomDetail("");

    if (isCreate) {
      if (
        selected.suggestedCurrency === "ARS" ||
        selected.suggestedCurrency === "USD"
      ) {
        setCurrency(selected.suggestedCurrency);
      }
      if (selected.referencePrice != null && fee.trim() === "") {
        setFee(String(selected.referencePrice));
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPayDay: "" | number =
      payDay.trim() === ""
        ? ""
        : Math.min(31, Math.max(1, Math.round(Number(payDay))));

    const basePayload = {
      name,
      contact,
      email,
      phone,
      origin,
      status,
      currency,
      startDate,
      endDate,
      payDay: parsedPayDay,
      payWeekday,
      planId: planId.trim(),
      planName: planName.trim(),
      planCustomDetail: planId === OTHER_PLAN_VALUE ? planCustomDetail : "",
      services,
      agreementUrl: agreementUrl.trim(),
      notes,
    };

    const parsed = clientInputSchema.safeParse({
      ...basePayload,
      terms: client?.terms ?? [],
      createdAt: client?.createdAt,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Revisá los campos del cliente.");
      return;
    }

    if (isCreate) {
      const feeNum = fee.trim() === "" ? NaN : Number(fee);
      if (!Number.isFinite(feeNum) || feeNum < 0) {
        setError("Completá el valor del acuerdo.");
        return;
      }
      setSaving(true);
      try {
        const newId = await createClientWithInitialTerm({
          ...basePayload,
          fee: feeNum,
          cycle,
        });

        let toastText = "Cliente creado";
        if (email.trim()) {
          try {
            const currentUser = getFirebaseAuth().currentUser;
            const token = currentUser ? await currentUser.getIdToken() : null;
            if (token) {
              const res = await fetch("/api/clients/welcome", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  clientId: newId,
                  name: name.trim(),
                  email: email.trim(),
                  contact: contact.trim() || undefined,
                  planName: planName.trim() || undefined,
                }),
              });
              const json = (await res.json().catch(() => null)) as {
                ok?: boolean;
                emailSent?: boolean;
                emailSkipped?: boolean;
                emailWarning?: string;
              } | null;

              if (res.ok && json?.ok) {
                if (json.emailSent) {
                  toastText = "Cliente creado y correo enviado";
                } else if (json.emailWarning) {
                  toastText = `Cliente creado (aviso: ${json.emailWarning})`;
                }
              } else {
                toastText = "Cliente creado (aviso: no se pudo enviar el correo)";
              }
            }
          } catch {
            toastText = "Cliente creado (aviso: no se pudo enviar el correo)";
          }
        }

        showToast(toastText);
        closeFormModal();
        openFicha(newId);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No se pudo crear el cliente."
        );
      } finally {
        setSaving(false);
      }
      return;
    }

    setSaving(true);
    try {
      await saveClient(parsed.data, client.id);
      showToast("Cambios guardados");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudieron guardar los cambios."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!client) return;
    askConfirm("¿Eliminar este registro? No se puede deshacer.", async () => {
      try {
        await deleteClient(client.id);
        showToast("Cliente eliminado");
        closeFormModal();
        closeFicha();
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "No se pudo eliminar el cliente."
        );
      }
    });
  };

  return {
    isCreate,
    name,
    setName,
    contact,
    setContact,
    email,
    setEmail,
    phone,
    setPhone,
    origin,
    setOrigin,
    status,
    setStatus,
    currency,
    setCurrency,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    payDay,
    setPayDay,
    payWeekday,
    setPayWeekday,
    fee,
    setFee,
    cycle,
    setCycle,
    planId,
    planCustomDetail,
    setPlanCustomDetail,
    handlePlanChange,
    activePlans,
    inactiveSelectedPlan,
    plansLoading,
    services,
    setServices,
    agreementUrl,
    setAgreementUrl,
    notes,
    setNotes,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  };
}

export function useTermForm(clientId: string) {
  const { data, showToast, closeFormModal } = useDashboard();
  const client = data.clients.find((c) => c.id === clientId);
  const currentTerm = client
    ? termAt(client, todayStr()) ?? termsOf(client).slice(-1)[0] ?? null
    : null;

  const [from, setFrom] = useState(todayStr());
  const [fee, setFee] = useState("");
  const [inc, setInc] = useState("");
  const [cycle, setCycle] = useState<Cycle>(currentTerm?.cycle ?? "mensual");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!client) return;
    setError(null);

    let resolvedFee: number;
    if (fee.trim() !== "") {
      resolvedFee = Number(fee);
    } else if (inc.trim() !== "" && currentTerm) {
      resolvedFee = Math.round(currentTerm.fee * (1 + Number(inc) / 100));
    } else {
      setError("Completá el nuevo valor o el porcentaje de aumento.");
      return;
    }

    const parsed = clientTermSchema.safeParse({
      from,
      fee: resolvedFee,
      cycle,
      note,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Acuerdo inválido.");
      return;
    }

    setSaving(true);
    try {
      await addClientTerm(client.id, client.terms, parsed.data);
      showToast("Acuerdo registrado");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo registrar el acuerdo."
      );
    } finally {
      setSaving(false);
    }
  };

  return {
    client,
    currentTerm,
    from,
    setFrom,
    fee,
    setFee,
    inc,
    setInc,
    cycle,
    setCycle,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    closeFormModal,
  };
}

export function usePaymentForm(opts?: {
  clientId?: string;
  payment?: PaymentRecord;
}) {
  const { data, ym, showToast, closeFormModal, askConfirm } = useDashboard();
  const payment = opts?.payment;
  const sortedClients = data.clients
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const initialClientId =
    payment?.clientId ?? opts?.clientId ?? sortedClients[0]?.id ?? "";

  const computeSuggestedAmount = (cid: string): string => {
    const c = data.clients.find((x) => x.id === cid);
    if (!c) return "";
    const st = stOf(c, ym, data.payments, data.settings.usdRate);
    if (st.pend <= 0) return "";
    const val =
      c.currency === "USD" ? st.pend / (data.settings.usdRate || 1) : st.pend;
    return String(Math.round(val * 100) / 100);
  };

  const initialClient = data.clients.find((x) => x.id === initialClientId);

  const [clientId, setClientId] = useState(initialClientId);
  const [date, setDate] = useState(
    payment?.date ??
      (ym === todayStr().slice(0, 7) ? todayStr() : ymEnd(ym))
  );
  const [amount, setAmount] = useState(
    payment ? String(payment.amount) : computeSuggestedAmount(initialClientId)
  );
  const [currency, setCurrency] = useState(
    payment?.currency ?? initialClient?.currency ?? "ARS"
  );
  const [method, setMethod] = useState(payment?.method ?? "Transferencia");
  const [concept, setConcept] = useState(payment?.concept ?? "Fee del período");
  const [invoice, setInvoice] = useState(payment?.invoice ?? "");
  const [note, setNote] = useState(payment?.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleClientChange = (nextId: string) => {
    setClientId(nextId);
    if (!payment) {
      const cc = data.clients.find((x) => x.id === nextId);
      if (cc) {
        setCurrency(cc.currency || "ARS");
        setAmount(computeSuggestedAmount(nextId));
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = paymentInputSchema.safeParse({
      clientId,
      date,
      amount: amount.trim() === "" ? NaN : Number(amount),
      currency,
      method,
      concept,
      invoice,
      note,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Datos del cobro inválidos.");
      return;
    }

    setSaving(true);
    try {
      await savePayment(parsed.data, payment?.id);
      showToast("Cobro guardado");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar el cobro."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!payment) return;
    askConfirm("¿Eliminar este registro? No se puede deshacer.", async () => {
      try {
        await deletePayment(payment.id);
        showToast("Cobro eliminado");
        closeFormModal();
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "No se pudo eliminar el cobro."
        );
      }
    });
  };

  return {
    isEdit: Boolean(payment),
    sortedClients,
    clientId,
    handleClientChange,
    date,
    setDate,
    amount,
    setAmount,
    currency,
    setCurrency,
    method,
    setMethod,
    concept,
    setConcept,
    invoice,
    setInvoice,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  };
}

export function useExpenseForm(expense?: ExpenseRecord) {
  const { data, showToast, closeFormModal, askConfirm } = useDashboard();
  const sortedClients = data.clients
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const [date, setDate] = useState(expense?.date ?? todayStr());
  const [category, setCategory] = useState(expense?.category ?? "IA");
  const [amount, setAmount] = useState(expense ? String(expense.amount) : "");
  const [currency, setCurrency] = useState(expense?.currency ?? "ARS");
  const [clientId, setClientId] = useState(expense?.clientId ?? "");
  const [note, setNote] = useState(expense?.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = expenseInputSchema.safeParse({
      date,
      category,
      amount: amount.trim() === "" ? NaN : Number(amount),
      currency,
      clientId,
      note,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Datos del gasto inválidos.");
      return;
    }

    setSaving(true);
    try {
      await saveExpense(parsed.data, expense?.id);
      showToast("Gasto guardado");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar el gasto."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!expense) return;
    askConfirm("¿Eliminar este registro? No se puede deshacer.", async () => {
      try {
        await deleteExpense(expense.id);
        showToast("Gasto eliminado");
        closeFormModal();
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "No se pudo eliminar el gasto."
        );
      }
    });
  };

  return {
    isEdit: Boolean(expense),
    sortedClients,
    date,
    setDate,
    category,
    setCategory,
    amount,
    setAmount,
    currency,
    setCurrency,
    clientId,
    setClientId,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  };
}

export function useCampaignForm(opts?: {
  clientId?: string;
  campaign?: CampaignRecord;
}) {
  const { data, showToast, closeFormModal, askConfirm } = useDashboard();
  const campaign = opts?.campaign;
  const sortedClients = data.clients
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const [clientId, setClientId] = useState(
    campaign?.clientId ?? opts?.clientId ?? sortedClients[0]?.id ?? ""
  );
  const [name, setName] = useState(campaign?.name ?? "");
  const [platform, setPlatform] = useState(campaign?.platform ?? "Meta Ads");
  const [channel, setChannel] = useState(campaign?.channel ?? "WhatsApp");
  const [date, setDate] = useState(campaign?.date ?? todayStr());
  const [currency, setCurrency] = useState(campaign?.currency ?? "ARS");
  const [spend, setSpend] = useState(campaign ? String(campaign.spend) : "");
  const [revenue, setRevenue] = useState(
    campaign ? String(campaign.revenue) : ""
  );
  const [leads, setLeads] = useState(
    campaign?.leads !== undefined ? String(campaign.leads) : ""
  );
  const [note, setNote] = useState(campaign?.note ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = campaignInputSchema.safeParse({
      clientId,
      name,
      platform,
      channel,
      date,
      currency,
      spend: spend.trim() === "" ? NaN : Number(spend),
      revenue: revenue.trim() === "" ? NaN : Number(revenue),
      leads: leads.trim() === "" ? undefined : Number(leads),
      note,
    });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "Datos de la campaña inválidos."
      );
      return;
    }

    setSaving(true);
    try {
      await saveCampaign(parsed.data, campaign?.id);
      showToast("Campaña guardada");
      closeFormModal();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar la campaña."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!campaign) return;
    askConfirm("¿Eliminar este registro? No se puede deshacer.", async () => {
      try {
        await deleteCampaign(campaign.id);
        showToast("Campaña eliminada");
        closeFormModal();
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : "No se pudo eliminar la campaña."
        );
      }
    });
  };

  return {
    isEdit: Boolean(campaign),
    sortedClients,
    clientId,
    setClientId,
    name,
    setName,
    platform,
    setPlatform,
    channel,
    setChannel,
    date,
    setDate,
    currency,
    setCurrency,
    spend,
    setSpend,
    revenue,
    setRevenue,
    leads,
    setLeads,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  };
}
