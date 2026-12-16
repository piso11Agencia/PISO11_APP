"use client";

import { ROLE_LABELS } from "@/constants/dashboard";
import { USERS_ADMIN_COPY } from "@/constants/users-admin";
import { UserFormModal } from "@/components/dashboard/sections/UserFormModal";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { nameOf } from "@/lib/dashboard/calculations";

export function UsuariosSection() {
  const {
    users,
    sortedClients,
    loading,
    saving,
    error,
    emailNotice,
    dismissEmailNotice,
    modalError,
    modalOpen,
    editingUser,
    reload,
    openCreateModal,
    openEditModal,
    closeModal,
    saveUser,
    toggleUserActive,
  } = useAdminUsers();

  return (
    <>
      <div className="head">
        <h2>{USERS_ADMIN_COPY.title}</h2>
        <div className="btns">
          <button
            type="button"
            className="btn pri"
            onClick={openCreateModal}
          >
            {USERS_ADMIN_COPY.newUserButton}
          </button>
        </div>
      </div>

      {emailNotice && (
        <div
          className="note"
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span>{emailNotice}</span>
          <button
            type="button"
            className="btn sm"
            onClick={dismissEmailNotice}
          >
            Cerrar
          </button>
        </div>
      )}

      {error && (
        <div className="note bad" role="alert">
          {error}{" "}
          <button
            type="button"
            className="btn sm"
            style={{ marginLeft: 8 }}
            onClick={() => void reload()}
          >
            Reintentar
          </button>
        </div>
      )}

      <section className="card">
        {loading ? (
          <div className="empty">{USERS_ADMIN_COPY.loading}</div>
        ) : users.length ? (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Mail</th>
                  <th>Rol</th>
                  <th>Marcas asignadas</th>
                  <th>Estado</th>
                  <th className="r">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const brandSummary =
                    u.role === "SUPERADMIN"
                      ? USERS_ADMIN_COPY.allBrandsLabel
                      : u.assignedClientIds.length
                        ? u.assignedClientIds
                            .map((cid) => nameOf(sortedClients, cid))
                            .join(", ")
                        : USERS_ADMIN_COPY.noBrandsAssigned;

                  return (
                    <tr key={u.uid}>
                      <td>
                        <strong>{u.name}</strong>
                      </td>
                      <td>{u.email}</td>
                      <td>{ROLE_LABELS[u.role]}</td>
                      <td style={{ maxWidth: 280 }}>{brandSummary}</td>
                      <td>
                        <span
                          className={`pill ${u.isActive ? "p-ok" : "p-pend"}`}
                        >
                          {u.isActive
                            ? USERS_ADMIN_COPY.activeLabel
                            : USERS_ADMIN_COPY.inactiveLabel}
                        </span>
                      </td>
                      <td className="r">
                        <div
                          className="btns"
                          style={{ justifyContent: "flex-end" }}
                        >
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => openEditModal(u)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => void toggleUserActive(u)}
                          >
                            {u.isActive ? "Desactivar" : "Activar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{USERS_ADMIN_COPY.empty}</div>
        )}
      </section>

      {modalOpen && (
        <UserFormModal
          user={editingUser}
          clients={sortedClients}
          saving={saving}
          error={modalError}
          onClose={closeModal}
          onSubmit={saveUser}
        />
      )}
    </>
  );
}
