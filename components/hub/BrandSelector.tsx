"use client";

import Link from "next/link";
import { HUB_COPY, HUB_ROLE_LABELS } from "@/constants/hub";
import type { BrandSelectorProps } from "@/types/hub";

export function BrandSelector({
  clients,
  selectedClientId,
  onSelectClient,
  onOpenBrandModal,
  onOpenPasswordModal,
  onSignOut,
  profile,
}: BrandSelectorProps) {
  const roleLabel = profile.role ? HUB_ROLE_LABELS[profile.role] : "";

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-3.5">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-base font-bold tracking-tight text-slate-900">
          {HUB_COPY.brandTitle}
        </span>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <span>{HUB_COPY.brandSelectorLabel}</span>
          <select
            value={selectedClientId}
            onChange={(e) => onSelectClient(e.target.value)}
            disabled={clients.length === 0}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none disabled:opacity-60"
          >
            {clients.length ? (
              clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))
            ) : (
              <option value="">{HUB_COPY.noBrandsAvailable}</option>
            )}
          </select>
        </label>

        {selectedClientId && (
          <button
            type="button"
            onClick={onOpenBrandModal}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {HUB_COPY.openBrandManualButton}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {profile.role === "SUPERADMIN" && (
          <Link
            href="/gestion"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Panel Gestión
          </Link>
        )}

        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-slate-900">
            {profile.name || profile.email}
          </p>
          <p className="text-[11px] text-slate-500">{roleLabel}</p>
        </div>

        <button
          type="button"
          onClick={onOpenPasswordModal}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        >
          {HUB_COPY.changePasswordButton}
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
        >
          {HUB_COPY.signOutButton}
        </button>
      </div>
    </header>
  );
}
