"use client";

import { useState, type FormEvent } from "react";
import { ADMIN_USER_ROLES } from "@/constants/users-admin";
import type { ClientRecord } from "@/lib/schemas/domain";
import type { UserRole } from "@/types/auth";
import type { UserFormModalProps } from "@/types/users-admin";

export function UserFormModal({
  user,
  clients,
  saving,
  error,
  onClose,
  onSubmit,
}: UserFormModalProps & { clients: ClientRecord[] }) {
  const isEdit = Boolean(user);

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(user?.role ?? "COLABORADOR");
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [assignedClientIds, setAssignedClientIds] = useState<string[]>(
    user?.assignedClientIds ?? []
  );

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
        <h3>{isEdit ? "Editar usuario" : "Nuevo usuario"}</h3>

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
            <span>
              {isEdit ? "Nueva contraseña (opcional)" : "Contraseña"}
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!isEdit}
              placeholder={
                isEdit ? "Dejar vacío para mantener" : "Mínimo 6 caracteres"
              }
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
            <span>Usuario activo (puede iniciar sesión)</span>
          </label>

          {(role === "COLABORADOR" || role === "COMMUNITY" || role === "CLIENTE") && (
            <div className="fld full">
              <span>Marcas asignadas ({assignedClientIds.length})</span>
              {clients.length ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                    gap: 8,
                    maxHeight: 220,
                    overflowY: "auto",
                    padding: 10,
                    borderRadius: 10,
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                  }}
                >
                  {clients.map((c) => {
                    const checked = assignedClientIds.includes(c.id);
                    return (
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
                          checked={checked}
                          onChange={() => toggleClient(c.id)}
                          style={{ width: 15, height: 15 }}
                        />
                        <span>{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <small>Todavía no hay clientes cargados para asignar.</small>
              )}
              {role === "CLIENTE" && assignedClientIds.length === 0 && (
                <div className="note" style={{ marginTop: 8 }}>
                  Este usuario tiene rol Cliente y todavía no tiene una marca
                  asignada.
                </div>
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
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
}
