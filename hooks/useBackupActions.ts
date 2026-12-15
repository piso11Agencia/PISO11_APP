"use client";

import { useRef, type ChangeEvent } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import {
  backupFilename,
  buildBackupJson,
  parseAndValidateBackupFile,
  saveFile,
} from "@/lib/dashboard/exporters";
import { importDashboardBackup } from "@/lib/firebase/firestore";

export function useBackupActions() {
  const { data, isAdmin, showToast, askConfirm } = useDashboard();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportBackup = () => {
    if (!isAdmin) return;
    const json = buildBackupJson({
      settings: data.settings,
      clients: data.clients,
      payments: data.payments,
      expenses: data.expenses,
      campaigns: data.campaigns,
    });
    saveFile(backupFilename(), json);
    showToast("Respaldo JSON descargado.");
  };

  const handleTriggerImport = () => {
    if (!isAdmin) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !isAdmin) return;

    try {
      const payload = await parseAndValidateBackupFile(file);
      const count =
        payload.clientes.length +
        payload.cobros.length +
        payload.gastos.length +
        payload.campanas.length;

      askConfirm(
        `Se van a importar ${count} registros del respaldo (clientes, cobros, gastos y campañas). ¿Continuar?`,
        async () => {
          try {
            const summary = await importDashboardBackup(payload);
            showToast(
              `Respaldo importado: ${summary.clients} clientes, ${summary.payments} cobros, ${summary.expenses} gastos, ${summary.campaigns} campañas.`
            );
          } catch (err) {
            showToast(
              err instanceof Error
                ? err.message
                : "No se pudo importar el respaldo."
            );
          }
        },
        "Importar"
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "El archivo no es un respaldo válido."
      );
    }
  };

  return {
    fileInputRef,
    handleExportBackup,
    handleTriggerImport,
    handleFileChange,
  };
}
