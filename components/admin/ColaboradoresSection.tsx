"use client";

import { CreateCollaboratorModal } from "@/components/admin/CreateCollaboratorModal";
import { EditCollaboratorModal } from "@/components/admin/EditCollaboratorModal";
import { ADMIN_COPY } from "@/constants/admin";
import { ROLE_LABELS } from "@/constants/dashboard";
import { USERS_ADMIN_COPY } from "@/constants/users-admin";
import { useAdminUsers } from "@/hooks/useAdminUsers";

export function ColaboradoresSection() {
  const {
    users,
    sortedClients,
    loading,
    saving,
    error,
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
        <h2>{ADMIN_COPY.collaboratorsTitle}</h2>
        <div className="btns">
          <button
            type="button"
            className="btn pri"
            onClick={openCreateModal}
          >
            {ADMIN_COPY.createCollaboratorBtn}
          </button>
        </div>
      </div>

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
                  <th>Estado</th>
                  <th className="r">Marcas asignadas</th>
                  <th className="r">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>{ROLE_LABELS[u.role]}</td>
                    <td>
                      <span
                        className={`pill ${u.isActive ? "p-ok" : "p-pend"}`}
                      >
                        {u.isActive ? "Activo" : "Suspendido"}
                      </span>
                    </td>
                    <td className="r">
                      {u.role === "SUPERADMIN"
                        ? "Todas"
                        : u.assignedClientIds.length}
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
                          {u.isActive ? "Suspender" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{USERS_ADMIN_COPY.empty}</div>
        )}
      </section>

      <CreateCollaboratorModal
        open={modalOpen && !editingUser}
        clients={sortedClients}
        saving={saving}
        error={modalError}
        onClose={closeModal}
        onSubmit={saveUser}
      />

      <EditCollaboratorModal
        user={modalOpen ? editingUser : null}
        clients={sortedClients}
        saving={saving}
        error={modalError}
        onClose={closeModal}
        onSubmit={saveUser}
      />
    </>
  );
}
