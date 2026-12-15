"use client";

import { useState, type FormEvent } from "react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { changePasswordSchema } from "@/lib/schemas/auth";

export function useChangePasswordModal(onClose: () => void) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const parsed = changePasswordSchema.safeParse({ newPassword });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? "La contraseña no es válida."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const user = getFirebaseAuth().currentUser;
    if (!user) {
      setError("Sesión no autenticada.");
      return;
    }

    setSaving(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed.data),
      });

      const body = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        message?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          body?.error ?? "No se pudo actualizar la contraseña."
        );
      }

      setSuccessMessage(
        body?.message ?? "Contraseña actualizada correctamente."
      );
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la contraseña."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (saving) return;
    setError(null);
    setSuccessMessage(null);
    setNewPassword("");
    setConfirmPassword("");
    onClose();
  };

  return {
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    saving,
    error,
    successMessage,
    handleSubmit,
    handleClose,
  };
}
