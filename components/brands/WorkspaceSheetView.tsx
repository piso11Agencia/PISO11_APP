"use client";

import { useState } from "react";
import {
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/brands/BrandWorkspaceIcons";
import {
  MAX_CELL_CHARS,
  MAX_RICH_TEXT_CHARS,
} from "@/lib/schemas/brand-workspace";
import type {
  PdfBlockSelection,
  WorkspaceBlockData,
  WorkspaceBlockDefinition,
  WorkspaceSheetData,
  WorkspaceSheetDefinition,
} from "@/types/brand-workspace";

interface WorkspaceSheetViewProps {
  sheetDef: WorkspaceSheetDefinition;
  sheetData: WorkspaceSheetData;
  canEdit: boolean;
  selectedPdfBlocks: PdfBlockSelection;
  onTogglePdfBlock: (key: string) => void;
  onUpdateKvRow: (
    sheetId: string,
    blockId: string,
    rowId: string,
    patch: { label?: string; value?: string }
  ) => void;
  onAddKvRow: (sheetId: string, blockId: string) => void;
  onRemoveKvRow: (sheetId: string, blockId: string, rowId: string) => void;
  onAddTableRow: (sheetId: string, blockId: string) => void;
  onUpdateTableCell: (
    sheetId: string,
    blockId: string,
    rowId: string,
    column: string,
    value: string
  ) => void;
  onRemoveTableRow: (sheetId: string, blockId: string, rowId: string) => void;
  onUpdateRichText: (sheetId: string, blockId: string, text: string) => void;
}

function isPasswordColumn(columnName: string): boolean {
  return /(contraseña|contrasena|password|clave)/i.test(columnName);
}

function resolveBlockData(
  blockDef: WorkspaceBlockDefinition,
  existing?: WorkspaceBlockData
): WorkspaceBlockData {
  if (existing && existing.type === blockDef.type) {
    return existing;
  }
  if (blockDef.type === "kv") {
    return { type: "kv", rows: blockDef.defaultRows };
  }
  if (blockDef.type === "table") {
    return {
      type: "table",
      columns: [...blockDef.columns],
      rows: blockDef.defaultRows ?? [],
    };
  }
  return { type: "richText", text: blockDef.defaultText ?? "" };
}

export function WorkspaceSheetView({
  sheetDef,
  sheetData,
  canEdit,
  selectedPdfBlocks,
  onTogglePdfBlock,
  onUpdateKvRow,
  onAddKvRow,
  onRemoveKvRow,
  onAddTableRow,
  onUpdateTableCell,
  onRemoveTableRow,
  onUpdateRichText,
}: WorkspaceSheetViewProps) {
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>(
    {}
  );

  const toggleReveal = (rowKey: string) => {
    setRevealedSecrets((prev) => ({
      ...prev,
      [rowKey]: !prev[rowKey],
    }));
  };

  return (
    <div className="space-y-5">
      {sheetDef.description && (
        <p className="text-sm text-[#b4b4c4]">{sheetDef.description}</p>
      )}

      {sheetDef.blocks.map((blockDef) => {
        const pdfKey = `${sheetDef.sheetId}:${blockDef.blockId}`;
        const blockData = resolveBlockData(
          blockDef,
          sheetData.blocks[blockDef.blockId]
        );

        return (
          <div
            key={blockDef.blockId}
            className="rounded-xl border border-white/10 bg-[#14141d] p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-sm font-semibold text-[#f4f4f8]">
                  {blockDef.title}
                </h3>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedPdfBlocks[pdfKey])}
                    onChange={() => onTogglePdfBlock(pdfKey)}
                    className="h-3.5 w-3.5 rounded border-white/25 bg-[#0b0b12] accent-[#b8ff1f]"
                  />
                  Incluir en PDF
                </label>
              </div>

              {canEdit &&
                blockDef.type === "kv" &&
                !blockDef.fixedLabels && (
                  <button
                    type="button"
                    onClick={() =>
                      onAddKvRow(sheetDef.sheetId, blockDef.blockId)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#b8ff1f]/40 bg-[#b8ff1f]/12 px-3 py-1 text-xs font-semibold text-[#b8ff1f] transition hover:bg-[#b8ff1f]/20"
                  >
                    <PlusIcon />
                    Agregar fila
                  </button>
                )}

              {canEdit && blockDef.type === "table" && (
                <button
                  type="button"
                  onClick={() =>
                    onAddTableRow(sheetDef.sheetId, blockDef.blockId)
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#b8ff1f]/40 bg-[#b8ff1f]/12 px-3 py-1 text-xs font-semibold text-[#b8ff1f] transition hover:bg-[#b8ff1f]/20"
                >
                  <PlusIcon />
                  Agregar fila
                </button>
              )}
            </div>

            {/* KV Block */}
            {blockDef.type === "kv" && blockData.type === "kv" && (
              <div className="divide-y divide-white/10">
                {blockData.rows.map((row) => {
                  const isFixed = Boolean(blockDef.fixedLabels || row.fixedLabel);
                  return (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2 py-2.5 md:grid-cols-12 md:items-start md:gap-4"
                    >
                      <div className="md:col-span-4">
                        {isFixed ? (
                          <span className="block pt-1.5 text-xs font-semibold text-[#e2e2ee]">
                            {row.label}
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={row.label}
                            onChange={(e) =>
                              onUpdateKvRow(
                                sheetDef.sheetId,
                                blockDef.blockId,
                                row.id,
                                { label: e.target.value }
                              )
                            }
                            disabled={!canEdit}
                            placeholder="Etiqueta…"
                            className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-xs font-semibold text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                          />
                        )}
                      </div>

                      <div className="flex items-start gap-2 md:col-span-8">
                        <textarea
                          rows={2}
                          value={row.value}
                          maxLength={MAX_CELL_CHARS}
                          onChange={(e) =>
                            onUpdateKvRow(
                              sheetDef.sheetId,
                              blockDef.blockId,
                              row.id,
                              { value: e.target.value }
                            )
                          }
                          disabled={!canEdit}
                          placeholder={
                            canEdit ? "Escribí la respuesta…" : "Sin completar"
                          }
                          className="w-full rounded-lg border border-white/15 bg-[#0b0b12] px-3 py-1.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                        />
                        {canEdit && !isFixed && (
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveKvRow(
                                sheetDef.sheetId,
                                blockDef.blockId,
                                row.id
                              )
                            }
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-xs font-medium text-[#ff8fae] transition hover:bg-[#441526]"
                          >
                            <TrashIcon />
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Table Block */}
            {blockDef.type === "table" && blockData.type === "table" && (
              <>
                {blockData.rows.length === 0 ? (
                  <p className="py-5 text-center text-sm text-[#b4b4c4]">
                    Sin filas cargadas.
                    {canEdit
                      ? " Usá 'Agregar fila' o importá desde Excel/CSV."
                      : ""}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/10 bg-[#0b0b12] text-xs font-semibold text-[#b4b4c4]">
                          {blockData.columns.map((col) => (
                            <th key={col} className="px-2.5 py-2">
                              {col}
                            </th>
                          ))}
                          {canEdit && (
                            <th className="w-20 px-2.5 py-2 text-right">
                              Acción
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {blockData.rows.map((row) => {
                          const rowSecretKey = `${pdfKey}:${row.id}`;
                          const isRevealed = Boolean(
                            revealedSecrets[rowSecretKey]
                          );

                          return (
                            <tr key={row.id} className="align-top">
                              {blockData.columns.map((col) => {
                                const isSecret =
                                  Boolean(blockDef.sensitive) &&
                                  isPasswordColumn(col);

                                return (
                                  <td key={col} className="p-2">
                                    {isSecret ? (
                                      <div className="flex items-center gap-1.5">
                                        <input
                                          type={
                                            isRevealed ? "text" : "password"
                                          }
                                          value={row.cells[col] ?? ""}
                                          maxLength={MAX_CELL_CHARS}
                                          onChange={(e) =>
                                            onUpdateTableCell(
                                              sheetDef.sheetId,
                                              blockDef.blockId,
                                              row.id,
                                              col,
                                              e.target.value
                                            )
                                          }
                                          disabled={!canEdit}
                                          className="w-full min-w-[120px] rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-sm text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            toggleReveal(rowSecretKey)
                                          }
                                          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-[#101017] px-2 py-1.5 text-xs font-medium text-[#b4b4c4] transition hover:border-white/30 hover:text-[#f4f4f8]"
                                          title={
                                            isRevealed ? "Ocultar" : "Mostrar"
                                          }
                                        >
                                          {isRevealed ? (
                                            <EyeOffIcon />
                                          ) : (
                                            <EyeIcon />
                                          )}
                                          <span className="hidden sm:inline">
                                            {isRevealed ? "Ocultar" : "Mostrar"}
                                          </span>
                                        </button>
                                      </div>
                                    ) : (
                                      <textarea
                                        rows={2}
                                        value={row.cells[col] ?? ""}
                                        maxLength={MAX_CELL_CHARS}
                                        onChange={(e) =>
                                          onUpdateTableCell(
                                            sheetDef.sheetId,
                                            blockDef.blockId,
                                            row.id,
                                            col,
                                            e.target.value
                                          )
                                        }
                                        disabled={!canEdit}
                                        className="w-full min-w-[130px] rounded-lg border border-white/15 bg-[#0b0b12] px-2.5 py-1.5 text-sm text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                                      />
                                    )}
                                  </td>
                                );
                              })}
                              {canEdit && (
                                <td className="p-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onRemoveTableRow(
                                        sheetDef.sheetId,
                                        blockDef.blockId,
                                        row.id
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-xs font-medium text-[#ff8fae] transition hover:bg-[#441526]"
                                  >
                                    <TrashIcon />
                                    Quitar
                                  </button>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {/* RichText Block */}
            {blockDef.type === "richText" && blockData.type === "richText" && (
              <div>
                <textarea
                  rows={5}
                  value={blockData.text}
                  maxLength={MAX_RICH_TEXT_CHARS}
                  onChange={(e) =>
                    onUpdateRichText(
                      sheetDef.sheetId,
                      blockDef.blockId,
                      e.target.value
                    )
                  }
                  disabled={!canEdit}
                  placeholder={
                    blockDef.placeholder ??
                    "Escribí notas, referencias o links…"
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 text-sm leading-relaxed text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
                />
                <div className="mt-1 text-right text-xs tabular-nums text-[#b4b4c4]/60">
                  {blockData.text.length.toLocaleString("es-AR")} /{" "}
                  {MAX_RICH_TEXT_CHARS.toLocaleString("es-AR")}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
