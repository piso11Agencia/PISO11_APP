"use client";

import { useState, type FormEvent } from "react";
import {
  loginInputSchema,
  resetPasswordInputSchema,
} from "@/lib/schemas/domain";
import type { DashboardAuthHandler, LoginFieldErrors } from "@/types/dashboard";

export function useLoginForm(
  authHandler?: DashboardAuthHandler,
  onSuccess?: () => void
) {
  const [email, setEmailState] = useState("");
  const [password, setPasswordState] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const setEmail = (value: string) => {
    setEmailState(value);
    setFieldErrors((prev) =>
      prev.email ? { ...prev, email: undefined } : prev
    );
  };

  const setPassword = (value: string) => {
    setPasswordState(value);
    setFieldErrors((prev) =>
      prev.password ? { ...prev, password: undefined } : prev
    );
  };

  const toggleShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setFieldErrors({});

    const parsed = loginInputSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: LoginFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "email" && !nextErrors.email) {
          nextErrors.email = issue.message;
        } else if (key === "password" && !nextErrors.password) {
          nextErrors.password = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    if (!authHandler) {
      setError("El servicio de autenticación no está disponible.");
      return;
    }

    setLoading(true);
    try {
      await authHandler.signIn(parsed.data.email, parsed.data.password);
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo iniciar sesión."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setInfo(null);
    setFieldErrors({});

    const parsed = resetPasswordInputSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldErrors({
        email:
          parsed.error.issues[0]?.message ??
          "Escribí tu mail para recuperar la contraseña.",
      });
      return;
    }

    if (!authHandler?.resetPassword) {
      setError("La recuperación de contraseña no está disponible.");
      return;
    }

    setLoading(true);
    try {
      await authHandler.resetPassword(parsed.data.email);
      setInfo("Te enviamos un mail para restablecer tu contraseña.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo enviar el correo de recuperación."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    password,
    showPassword,
    fieldErrors,
    error,
    info,
    loading,
    setEmail,
    setPassword,
    toggleShowPassword,
    handleSubmit,
    handleReset,
  };
}
