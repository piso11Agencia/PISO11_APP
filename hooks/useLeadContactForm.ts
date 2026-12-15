"use client";

import { useState, type FormEvent } from "react";
import { WA_NUMBER } from "@/constants/landing";
import type {
  LeadContactPayload,
  LeadFormErrors,
  LeadSentState,
} from "@/types/landing";

export function useLeadContactForm() {
  const [nombre, setNombre] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [tel, setTel] = useState("");
  const [servicio, setServicio] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<LeadFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sentState, setSentState] = useState<LeadSentState>("idle");

  const whatsappResultUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
    `Hola vengo de su página web, quiero info de ${servicio || "sus servicios"}. Soy ${nombre.trim()}${
      empresa.trim() ? ` (${empresa.trim()})` : ""
    }.`
  )}`;

  const updateNombre = (value: string) => {
    setNombre(value);
    if (errors.nombre) {
      setErrors((prev) => ({ ...prev, nombre: false }));
    }
  };

  const updateTel = (value: string) => {
    setTel(value);
    if (errors.tel) {
      setErrors((prev) => ({ ...prev, tel: false }));
    }
  };

  const updateServicio = (value: string) => {
    setServicio(value);
    if (errors.servicio) {
      setErrors((prev) => ({ ...prev, servicio: false }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: LeadFormErrors = {
      nombre: !nombre.trim(),
      tel: tel.replace(/\D/g, "").length < 8,
      servicio: !servicio.trim(),
    };
    setErrors(nextErrors);

    if (nextErrors.nombre || nextErrors.tel || nextErrors.servicio) {
      return;
    }

    const payload: LeadContactPayload = {
      nombre: nombre.trim(),
      empresa: empresa.trim(),
      whatsapp: tel.trim(),
      servicio,
      origen: typeof window !== "undefined" ? window.location.href : "",
      web: honeypot,
    };

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      setSentState(response.ok && data?.ok ? "ok" : "fallback");
    } catch {
      setSentState("fallback");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    nombre,
    empresa,
    tel,
    servicio,
    honeypot,
    errors,
    submitting,
    sentState,
    whatsappResultUrl,
    updateNombre,
    setEmpresa,
    updateTel,
    updateServicio,
    setHoneypot,
    handleSubmit,
  };
}
