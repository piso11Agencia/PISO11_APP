"use client";

import { ROLE_LABELS } from "@/constants/dashboard";
import { MODULE_LABELS, ROLES_ADMIN_COPY } from "@/constants/roles-admin";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { USER_ROLES } from "@/types/auth";
import { MODULE_KEYS } from "@/types/rbac";

export function RolesPermisosSection() {
  const {
    matrix,
    modules,
    loading,
    saving,
    error,
    hasChanges,
    reload,
    togglePermission,
    resetChanges,
    savePermissions,
  } = useRolePermissions();

  const moduleRows =
    modules.length > 0
      ? modules.map((m) => ({
          key: m.key,
          label: MODULE_LABELS[m.key] ?? m.label,
        }))
      : MODULE_KEYS.map((key) => ({
          key,
          label: MODULE_LABELS[key],
        }));

  return (
    <>
      <div className="head">
        <div>
          <h2>{ROLES_ADMIN_COPY.title}</h2>
          <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: 13 }}>
            {ROLES_ADMIN_COPY.subtitle}
          </p>
        </div>
        <div className="btns">
          {hasChanges && (
            <button
              type="button"
              className="btn"
              disabled={saving}
              onClick={resetChanges}
            >
              {ROLES_ADMIN_COPY.resetButton}
            </button>
          )}
          <button
            type="button"
            className="btn pri"
            disabled={loading || saving || !hasChanges}
            onClick={() => void savePermissions()}
          >
            {saving ? ROLES_ADMIN_COPY.saving : ROLES_ADMIN_COPY.saveButton}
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
            {ROLES_ADMIN_COPY.retryButton}
          </button>
        </div>
      )}

      <section className="card">
        {loading ? (
          <div className="empty">{ROLES_ADMIN_COPY.loading}</div>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Módulo</th>
                  {USER_ROLES.map((role) => (
                    <th key={role} style={{ textAlign: "center" }}>
                      <div>{ROLE_LABELS[role]}</div>
                      {role === "SUPERADMIN" && (
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 400,
                            color: "var(--muted)",
                          }}
                        >
                          {ROLES_ADMIN_COPY.superadminLockedHint}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {moduleRows.map((mod) => (
                  <tr key={mod.key}>
                    <td>
                      <strong>{mod.label}</strong>
                    </td>
                    {USER_ROLES.map((role) => {
                      const access = matrix[role][mod.key];
                      const isLocked = role === "SUPERADMIN";
                      return (
                        <td key={role} style={{ textAlign: "center" }}>
                          <div
                            style={{
                              display: "inline-flex",
                              gap: 10,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <label
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                fontSize: 12,
                                cursor: isLocked ? "not-allowed" : "pointer",
                                opacity: isLocked ? 0.7 : 1,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={access.canView}
                                disabled={isLocked || saving}
                                onChange={() =>
                                  togglePermission(role, mod.key, "canView")
                                }
                              />
                              <span>{ROLES_ADMIN_COPY.viewLabel}</span>
                            </label>
                            <label
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 4,
                                fontSize: 12,
                                cursor: isLocked ? "not-allowed" : "pointer",
                                opacity: isLocked ? 0.7 : 1,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={access.canEdit}
                                disabled={isLocked || saving}
                                onChange={() =>
                                  togglePermission(role, mod.key, "canEdit")
                                }
                              />
                              <span>{ROLES_ADMIN_COPY.editLabel}</span>
                            </label>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
