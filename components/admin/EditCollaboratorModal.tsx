"use client";

import { useState, type FormEvent } from "react";
import { ADMIN_COPY } from "@/constants/admin";
import { ADMIN_USER_ROLES } from "@/constants/users-admin";
import type { EditCollaboratorModalProps } from "@/types/admin";
import type { UserProfileRecord, UserRole } from "@/types/auth";

function EditCollaboratorForm({
  user,
  clients,
  saving,
  error,
  onClose,
  onSubmit,
}: Omit<EditCollaboratorModalProps, "user"> & { user: UserProfileRecord }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(user.role);
  const [isActive, setIsActive] = useState(user.isActive);
  const [assignedClientIds, setAssignedClientIds] = useState<string[]>(
    user.assignedClientIds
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
        <h3>{ADMIN_COPY.editModalTitle}</h3>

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
            <span>Nueva contraseña (opcional)</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Dejar vacío para mantener la actual"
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
            <span>Acceso activo (desmarcar para suspender)</span>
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
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function EditCollaboratorModal({
  user,
  clients,
  saving,
  error,
  onClose,
  onSubmit,
}: EditCollaboratorModalProps) {
  if (!user) return null;

  return (
    <EditCollaboratorForm
      key={user.uid}
      user={user}
      clients={clients}
      saving={saving}
      error={error}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}
