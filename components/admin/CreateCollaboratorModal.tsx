"use client";

import { useState, type FormEvent } from "react";
import { ADMIN_COPY } from "@/constants/admin";
import { ADMIN_USER_ROLES } from "@/constants/users-admin";
import type { CreateCollaboratorModalProps } from "@/types/admin";
import type { UserRole } from "@/types/auth";

export function CreateCollaboratorModal({
  open,
  clients,
  saving,
  error,
  onClose,
  onSubmit,
}: CreateCollaboratorModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("COLABORADOR");
  const [isActive, setIsActive] = useState(true);
  const [assignedClientIds, setAssignedClientIds] = useState<string[]>([]);

  if (!open) return null;

  const toggleClient = (clientId: string) => {
    setAssignedClientIds((prev) =>
      prev.includes(clientId)
        ? prev.filter((id) => id !== clientId)
        : [...prev, clientId]
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void onSubmit({
      name,
      email,
      password,
      role,
      isActive,
      assignedClientIds,
    });
  };

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
      >
        <h3>{ADMIN_COPY.createModalTitle}</h3>

        <div className="fgrid">
          <label className="fld">
            <span>Nombre completo</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label className="fld">
            <span>Mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="fld">
            <span>Contraseña inicial</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              required
            />
          </label>

          <label className="fld">
            <span>Rol</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              {ADMIN_USER_ROLES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label
            className="fld full"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              style={{ width: 16, height: 16 }}
            />
            <span>Usuario activo</span>
          </label>

          {(role === "COLABORADOR" || role === "COMMUNITY" || role === "CLIENTE") && (
            <div className="fld full">
              <span>Marcas asignadas ({assignedClientIds.length})</span>
              {clients.length ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 8,
                    maxHeight: 220,
                    overflowY: "auto",
                    padding: 10,
                    borderRadius: 10,
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                  }}
                >
                  {clients.map((c) => (
                    <label
                      key={c.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        cursor: "pointer",
                        fontSize: 13.5,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={assignedClientIds.includes(c.id)}
                        onChange={() => toggleClient(c.id)}
                        style={{ width: 15, height: 15 }}
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <small>No hay marcas cargadas para asignar.</small>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}

        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button type="submit" className="btn pri" disabled={saving}>
            {saving ? "Creando…" : "Crear colaborador"}
          </button>
        </div>
      </form>
    </div>
  );
}
