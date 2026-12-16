"use client";

import { useState } from "react";
import {
  LockIcon,
  PanelLeftIcon,
  PdfDocumentIcon,
  SaveDiskIcon,
  SpreadsheetIcon,
} from "@/components/brands/BrandWorkspaceIcons";
import { ManualMarcaView } from "@/components/brands/ManualMarcaView";
import { ServicesContractView } from "@/components/brands/ServicesContractView";
import { WorkspaceSheetView } from "@/components/brands/WorkspaceSheetView";
import {
  BRAND_WORKSPACE_LABELS,
  EXCEL_ACCEPTED_EXTENSIONS,
} from "@/constants/brand-workspace";
import {
  WORKSPACE_SHEETS_CATALOG,
  WORKSPACE_SHEET_CATEGORIES,
  createDefaultSheetData,
} from "@/constants/workspace-sheets";
import { useBrandWorkspaceEditor } from "@/hooks/useBrandWorkspaceEditor";
import { useServicePlans } from "@/hooks/useServicePlans";
import type { BrandWorkspaceEditorProps } from "@/types/brand-workspace";

function formatUpdatedAt(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function BrandWorkspaceEditor({
  clientId,
  onSaved,
}: BrandWorkspaceEditorProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { activePlans } = useServicePlans({ activeOnly: true });

  const {
    clientName,
    canEdit,
    setActiveSheetId,
    activeSheet,
    toneOfVoice,
    setToneOfVoice,
    monthlyGoals,
    setMonthlyGoals,
    brandGuidelinesText,
    setBrandGuidelinesText,
    serviceContract,
    sheets,
    updatedAt,
    updatedBy,
    loading,
    saving,
    importingPdf,
    importingExcel,
    exportingPdf,
    error,
    successMessage,
    pendingPdfImport,
    pendingExcelImport,
    selectedPdfBlocks,
    selectedPdfCount,
    fileInputRef,
    excelInputRef,
    reload,
    handleSave,
    updateAdminField,
    addServiceItem,
    updateServiceItem,
    removeServiceItem,
    updateKvRow,
    addKvRow,
    removeKvRow,
    addTableRow,
    updateTableCell,
    removeTableRow,
    updateRichText,
    togglePdfBlock,
    selectAllPdfBlocks,
    deselectAllPdfBlocks,
    handleExportPdf,
    triggerExcelPicker,
    handleExcelSelected,
    applyExcelImport,
    cancelExcelImport,
    triggerPdfPicker,
    handlePdfSelected,
    applyPdfImport,
    cancelPdfImport,
  } = useBrandWorkspaceEditor(clientId, onSaved);

  if (loading) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#101017] p-6 text-[#f4f4f8]">
        <p className="text-sm text-[#b4b4c4]">
          {BRAND_WORKSPACE_LABELS.loadingMessage}
        </p>
      </section>
    );
  }

  const activeSheetData =
    sheets[activeSheet.sheetId] ?? createDefaultSheetData(activeSheet.sheetId);

  return (
    <section className="rounded-2xl border border-white/10 bg-[#101017] p-4 text-[#f4f4f8] sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#b8ff1f]">
              {BRAND_WORKSPACE_LABELS.eyebrow}
            </p>
            {!canEdit && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#f2c35b]/35 bg-[#3b2d08] px-2.5 py-0.5 text-[11px] font-semibold text-[#f2c35b]">
                <LockIcon className="h-3 w-3" />
                {BRAND_WORKSPACE_LABELS.readOnlyBadge}
              </span>
            )}
          </div>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#f4f4f8]">
            {clientName || BRAND_WORKSPACE_LABELS.defaultClientName}
          </h2>
          {updatedAt && (
            <p className="mt-1 text-xs text-[#b4b4c4]">
              Última actualización: {formatUpdatedAt(updatedAt)}
              {updatedBy ? ` · ${updatedBy}` : ""}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-expanded={!sidebarCollapsed}
            className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-[#14141d] px-3 py-2 text-xs font-semibold text-[#e2e2ee] transition hover:border-white/30 hover:text-white md:inline-flex"
            title={sidebarCollapsed ? "Mostrar secciones" : "Ocultar secciones"}
          >
            <PanelLeftIcon className="h-4 w-4 text-[#b8ff1f]" />
            {sidebarCollapsed ? "Mostrar menú" : "Ocultar menú"}
          </button>

          {canEdit && activeSheet.kind !== "manualMarca" && (
            <>
              <button
                type="button"
                onClick={triggerExcelPicker}
                disabled={importingExcel || saving}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#14141d] px-3 py-2 text-xs font-semibold text-[#f4f4f8] transition hover:border-[#7fdca3]/50 hover:bg-[#191b24] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <SpreadsheetIcon className="h-4 w-4 text-[#7fdca3]" />
                {importingExcel
                  ? BRAND_WORKSPACE_LABELS.importingExcelButton
                  : BRAND_WORKSPACE_LABELS.importExcelButton}
              </button>
              <input
                ref={excelInputRef}
                type="file"
                accept={EXCEL_ACCEPTED_EXTENSIONS}
                className="hidden"
                onChange={handleExcelSelected}
              />
            </>
          )}

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#14141d] p-1">
            <button
              type="button"
              onClick={selectAllPdfBlocks}
              className="rounded-md border border-transparent bg-transparent px-2.5 py-1 text-[11px] font-medium text-[#e2e2ee] transition hover:bg-white/10 hover:text-white"
            >
              {BRAND_WORKSPACE_LABELS.selectAllPdfButton}
            </button>
            <span className="text-white/15">|</span>
            <button
              type="button"
              onClick={deselectAllPdfBlocks}
              className="rounded-md border border-transparent bg-transparent px-2.5 py-1 text-[11px] font-medium text-[#e2e2ee] transition hover:bg-white/10 hover:text-white"
            >
              {BRAND_WORKSPACE_LABELS.deselectAllPdfButton}
            </button>
            <button
              type="button"
              onClick={() => void handleExportPdf()}
              disabled={exportingPdf || selectedPdfCount === 0}
              className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#0b0b12] px-2.5 py-1 text-xs font-semibold text-[#f4f4f8] transition hover:border-[#b8ff1f]/45 hover:text-[#b8ff1f] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <PdfDocumentIcon className="h-3.5 w-3.5 text-[#f2c35b]" />
              {exportingPdf
                ? BRAND_WORKSPACE_LABELS.exportingPdfButton
                : `${BRAND_WORKSPACE_LABELS.exportPdfButton} (${selectedPdfCount})`}
            </button>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || importingPdf || importingExcel}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#b8ff1f] px-4 py-2 text-xs font-bold text-[#0b0b12] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <SaveDiskIcon className="h-3.5 w-3.5" />
              {saving
                ? BRAND_WORKSPACE_LABELS.savingButton
                : BRAND_WORKSPACE_LABELS.saveButton}
            </button>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ff8fae]/30 bg-[#441526] px-4 py-3 text-sm text-[#ff8fae]"
        >
          <span>{error}</span>
          {!clientName && (
            <button
              type="button"
              onClick={() => void reload()}
              className="rounded-md border border-[#ff8fae]/40 bg-[#0b0b12] px-2.5 py-1 text-xs font-medium text-[#ff8fae] hover:bg-[#441526]"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#7fdca3]/30 bg-[#12351f] px-4 py-3 text-sm text-[#7fdca3]"
        >
          {successMessage}
        </div>
      )}

      {/* Excel Preview Banner */}
      {pendingExcelImport && (
        <div
          role="dialog"
          aria-label={BRAND_WORKSPACE_LABELS.excelPreviewTitle}
          className="mt-4 rounded-xl border border-[#b8ff1f]/35 bg-[#14141d] p-4 text-sm text-[#f4f4f8]"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-[#b8ff1f]">
                {BRAND_WORKSPACE_LABELS.excelPreviewTitle}
              </p>
              <p className="mt-0.5 text-xs text-[#b4b4c4]">
                Archivo:{" "}
                <span className="font-medium text-[#f4f4f8]">
                  {pendingExcelImport.fileName}
                </span>{" "}
                (hoja &ldquo;{pendingExcelImport.excelSheetName}&rdquo;) →{" "}
                <span className="font-medium text-[#7fdca3]">
                  {pendingExcelImport.targetLabel}
                </span>
              </p>
            </div>
            <span className="rounded-full border border-[#b8ff1f]/30 bg-[#b8ff1f]/12 px-2.5 py-0.5 text-xs font-semibold text-[#b8ff1f]">
              {pendingExcelImport.serviceItems?.length ??
                pendingExcelImport.tableRows?.length ??
                pendingExcelImport.kvRows?.length ??
                0}{" "}
              registros listos
            </span>
          </div>

          {pendingExcelImport.warnings.length > 0 && (
            <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-[#f2c35b]">
              {pendingExcelImport.warnings.slice(0, 3).map((warn, idx) => (
                <li key={idx}>{warn}</li>
              ))}
              {pendingExcelImport.warnings.length > 3 && (
                <li>
                  +{pendingExcelImport.warnings.length - 3} advertencias más.
                </li>
              )}
            </ul>
          )}

          {/* Mini Preview Table */}
          {pendingExcelImport.serviceItems && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-[#0b0b12]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-[#101017] text-[#b4b4c4]">
                  <tr>
                    <th className="px-2.5 py-1.5">Servicio</th>
                    <th className="px-2.5 py-1.5">Moneda</th>
                    <th className="px-2.5 py-1.5 text-right">Importe</th>
                    <th className="px-2.5 py-1.5">Período</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {pendingExcelImport.serviceItems.slice(0, 5).map((item) => (
                    <tr key={item.id}>
                      <td className="px-2.5 py-1.5 font-medium text-[#f4f4f8]">
                        {item.name}
                      </td>
                      <td className="px-2.5 py-1.5 text-[#b4b4c4]">
                        {item.currency}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-[#b8ff1f]">
                        {item.amount != null
                          ? item.amount.toLocaleString("es-AR")
                          : "-"}
                      </td>
                      <td className="px-2.5 py-1.5 text-[#b4b4c4]">
                        {item.period || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pendingExcelImport.tableColumns && pendingExcelImport.tableRows && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-[#0b0b12]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-[#101017] text-[#b4b4c4]">
                  <tr>
                    {pendingExcelImport.tableColumns.map((col) => (
                      <th key={col} className="px-2.5 py-1.5">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {pendingExcelImport.tableRows.slice(0, 5).map((row) => (
                    <tr key={row.id}>
                      {pendingExcelImport.tableColumns!.map((col) => (
                        <td key={col} className="px-2.5 py-1.5 text-[#f4f4f8]">
                          {row.cells[col] || "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pendingExcelImport.kvRows && (
            <div className="mt-3 rounded-lg border border-white/10 bg-[#0b0b12] p-2.5 text-xs">
              {pendingExcelImport.kvRows.slice(0, 5).map((row) => (
                <div
                  key={row.id}
                  className="flex gap-2 border-b border-white/10 py-1 last:border-b-0"
                >
                  <span className="w-1/3 font-semibold text-[#e2e2ee]">
                    {row.label}:
                  </span>
                  <span className="w-2/3 text-[#b4b4c4]">
                    {row.value || "-"}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyExcelImport("replace")}
              className="rounded-lg bg-[#b8ff1f] px-3 py-1.5 text-xs font-bold text-[#0b0b12] transition hover:brightness-95"
            >
              {BRAND_WORKSPACE_LABELS.excelReplaceButton}
            </button>
            {pendingExcelImport.kind !== "kv" && (
              <button
                type="button"
                onClick={() => applyExcelImport("append")}
                className="rounded-lg border border-white/15 bg-[#101017] px-3 py-1.5 text-xs font-semibold text-[#f4f4f8] transition hover:border-white/30"
              >
                {BRAND_WORKSPACE_LABELS.excelAppendButton}
              </button>
            )}
            <button
              type="button"
              onClick={cancelExcelImport}
              className="rounded-lg border border-transparent bg-transparent px-3 py-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]"
            >
              {BRAND_WORKSPACE_LABELS.excelCancelButton}
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Layout: Secondary Sidebar + Active Sheet */}
      <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-start md:gap-0">
        {/* Mobile Sheet Selector */}
        <div className="md:hidden">
          <label
            htmlFor={`sheet-select-${clientId}`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#b4b4c4]"
          >
            Sección del workspace
          </label>
          <select
            id={`sheet-select-${clientId}`}
            value={activeSheet.sheetId}
            onChange={(e) => setActiveSheetId(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2 text-sm font-medium text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none"
          >
            {WORKSPACE_SHEET_CATEGORIES.map((category) => (
              <optgroup
                key={category}
                label={category}
                className="bg-[#101017] text-[#b4b4c4]"
              >
                {WORKSPACE_SHEETS_CATALOG.filter(
                  (s) => s.category === category
                ).map((sheet) => (
                  <option
                    key={sheet.sheetId}
                    value={sheet.sheetId}
                    className="bg-[#101017] text-[#f4f4f8]"
                  >
                    {sheet.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Desktop Secondary Sidebar (Animated Collapsible) */}
        <div
          className={`hidden shrink-0 overflow-hidden transition-all duration-300 ease-in-out md:block ${
            sidebarCollapsed
              ? "pointer-events-none mr-0 w-0 opacity-0"
              : "mr-6 w-64 opacity-100"
          }`}
          aria-hidden={sidebarCollapsed}
        >
          <aside
            aria-label="Navegación de hojas del workspace"
            className="w-64 space-y-4 rounded-xl border border-white/10 bg-[#0b0b12] p-3"
          >
            {WORKSPACE_SHEET_CATEGORIES.map((category) => {
              const categorySheets = WORKSPACE_SHEETS_CATALOG.filter(
                (s) => s.category === category
              );
              return (
                <div key={category}>
                  <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-[#b4b4c4]/75">
                    {category}
                  </p>
                  <ul className="m-0 list-none space-y-0.5 p-0">
                    {categorySheets.map((sheet) => {
                      const isActive = sheet.sheetId === activeSheet.sheetId;
                      return (
                        <li key={sheet.sheetId}>
                          <button
                            type="button"
                            onClick={() => setActiveSheetId(sheet.sheetId)}
                            tabIndex={sidebarCollapsed ? -1 : 0}
                            className={
                              isActive
                                ? "w-full rounded-lg border border-[#b8ff1f]/45 bg-[#b8ff1f]/15 px-2.5 py-1.5 text-left text-xs font-semibold text-[#b8ff1f]"
                                : "w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-left text-xs font-medium text-[#d4d4e0] transition hover:bg-white/8 hover:text-white"
                            }
                          >
                            {sheet.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </aside>
        </div>

        {/* Active Sheet Content */}
        <form onSubmit={handleSave} className="min-w-0 flex-1 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b8ff1f]">
              {activeSheet.category}
            </p>
            <h3 className="mt-0.5 text-lg font-bold tracking-tight text-[#f4f4f8]">
              {activeSheet.title}
            </h3>
          </div>

          {activeSheet.kind === "serviceContract" && (
            <ServicesContractView
              serviceContract={serviceContract}
              catalogPlans={activePlans}
              canEdit={canEdit}
              selectedPdfBlocks={selectedPdfBlocks}
              onTogglePdfBlock={togglePdfBlock}
              onUpdateAdminField={updateAdminField}
              onAddItem={addServiceItem}
              onUpdateItem={updateServiceItem}
              onRemoveItem={removeServiceItem}
            />
          )}

          {activeSheet.kind === "sheet" && (
            <WorkspaceSheetView
              sheetDef={activeSheet}
              sheetData={activeSheetData}
              canEdit={canEdit}
              selectedPdfBlocks={selectedPdfBlocks}
              onTogglePdfBlock={togglePdfBlock}
              onUpdateKvRow={updateKvRow}
              onAddKvRow={addKvRow}
              onRemoveKvRow={removeKvRow}
              onAddTableRow={addTableRow}
              onUpdateTableCell={updateTableCell}
              onRemoveTableRow={removeTableRow}
              onUpdateRichText={updateRichText}
            />
          )}

          {activeSheet.kind === "manualMarca" && (
            <ManualMarcaView
              clientId={clientId}
              canEdit={canEdit}
              saving={saving}
              importingPdf={importingPdf}
              toneOfVoice={toneOfVoice}
              onChangeToneOfVoice={setToneOfVoice}
              monthlyGoals={monthlyGoals}
              onChangeMonthlyGoals={setMonthlyGoals}
              brandGuidelinesText={brandGuidelinesText}
              onChangeBrandGuidelinesText={setBrandGuidelinesText}
              selectedPdfBlocks={selectedPdfBlocks}
              onTogglePdfBlock={togglePdfBlock}
              pendingPdfImport={pendingPdfImport}
              fileInputRef={fileInputRef}
              onTriggerPdfPicker={triggerPdfPicker}
              onPdfSelected={handlePdfSelected}
              onApplyPdfImport={applyPdfImport}
              onCancelPdfImport={cancelPdfImport}
            />
          )}

          {canEdit && (
            <div className="flex justify-end border-t border-white/10 pt-4">
              <button
                type="submit"
                disabled={saving || importingPdf || importingExcel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#b8ff1f] px-4 py-2.5 text-sm font-bold text-[#0b0b12] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <SaveDiskIcon />
                {saving
                  ? BRAND_WORKSPACE_LABELS.savingButton
                  : BRAND_WORKSPACE_LABELS.saveButton}
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
