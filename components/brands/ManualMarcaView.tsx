"use client";

import type { ChangeEvent, RefObject } from "react";
import { PdfDocumentIcon } from "@/components/brands/BrandWorkspaceIcons";
import {
  BRAND_PDF_IMPORT_MODES,
  BRAND_WORKSPACE_LABELS,
} from "@/constants/brand-workspace";
import {
  MAX_BRAND_GUIDELINES_CHARS,
  MAX_MONTHLY_GOALS_CHARS,
  MAX_TONE_OF_VOICE_CHARS,
} from "@/lib/schemas/brand-workspace";
import type {
  BrandPdfImportMode,
  PdfBlockSelection,
  PendingPdfImport,
} from "@/types/brand-workspace";

interface ManualMarcaViewProps {
  clientId: string;
  canEdit: boolean;
  saving: boolean;
  importingPdf: boolean;
  toneOfVoice: string;
  onChangeToneOfVoice: (value: string) => void;
  monthlyGoals: string;
  onChangeMonthlyGoals: (value: string) => void;
  brandGuidelinesText: string;
  onChangeBrandGuidelinesText: (value: string) => void;
  selectedPdfBlocks: PdfBlockSelection;
  onTogglePdfBlock: (key: string) => void;
  pendingPdfImport: PendingPdfImport | null;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onTriggerPdfPicker: () => void;
  onPdfSelected: (event: ChangeEvent<HTMLInputElement>) => void;
  onApplyPdfImport: (mode: BrandPdfImportMode) => void;
  onCancelPdfImport: () => void;
}

export function ManualMarcaView({
  clientId,
  canEdit,
  saving,
  importingPdf,
  toneOfVoice,
  onChangeToneOfVoice,
  monthlyGoals,
  onChangeMonthlyGoals,
  brandGuidelinesText,
  onChangeBrandGuidelinesText,
  selectedPdfBlocks,
  onTogglePdfBlock,
  pendingPdfImport,
  fileInputRef,
  onTriggerPdfPicker,
  onPdfSelected,
  onApplyPdfImport,
  onCancelPdfImport,
}: ManualMarcaViewProps) {
  return (
    <div className="space-y-5">
      {canEdit && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#14141d] px-4 py-3">
          <p className="text-xs text-[#b4b4c4]">
            Podés extraer texto automáticamente desde un manual de marca en PDF.
          </p>
          <div>
            <button
              type="button"
              onClick={onTriggerPdfPicker}
              disabled={importingPdf || saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b0b12] px-3.5 py-1.5 text-xs font-semibold text-[#f4f4f8] transition hover:border-[#b8ff1f]/50 hover:text-[#b8ff1f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PdfDocumentIcon className="h-3.5 w-3.5 text-[#f2c35b]" />
              {importingPdf
                ? BRAND_WORKSPACE_LABELS.importingPdfButton
                : BRAND_WORKSPACE_LABELS.importPdfButton}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={onPdfSelected}
            />
          </div>
        </div>
      )}

      {pendingPdfImport && (
        <div
          role="dialog"
          aria-label={BRAND_WORKSPACE_LABELS.pdfConflictTitle}
          className="rounded-xl border border-[#f2c35b]/35 bg-[#3b2d08]/60 p-4 text-sm text-[#f4f4f8]"
        >
          <p className="font-semibold text-[#f2c35b]">
            {BRAND_WORKSPACE_LABELS.pdfConflictTitle}
          </p>
          <p className="mt-1 text-[#e2e2ee]">
            {BRAND_WORKSPACE_LABELS.pdfConflictDescription}{" "}
            <span className="font-medium text-white">
              ({pendingPdfImport.fileName}
              {pendingPdfImport.pageCount != null
                ? `, ${pendingPdfImport.pageCount} páginas`
                : ""}
              )
            </span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {BRAND_PDF_IMPORT_MODES.map((item) => (
              <button
                key={item.mode}
                type="button"
                onClick={() => onApplyPdfImport(item.mode)}
                className={
                  item.mode === "replace"
                    ? "rounded-lg bg-[#b8ff1f] px-3 py-1.5 text-xs font-bold text-[#0b0b12] hover:brightness-95"
                    : "rounded-lg border border-white/20 bg-[#101017] px-3 py-1.5 text-xs font-semibold text-[#f4f4f8] hover:border-white/40"
                }
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onCancelPdfImport}
              className="rounded-lg border border-transparent bg-transparent px-3 py-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]"
            >
              {BRAND_WORKSPACE_LABELS.pdfCancelButton}
            </button>
          </div>
        </div>
      )}

      {/* Tono de voz */}
      <div className="rounded-xl border border-white/10 bg-[#14141d] p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <label
              htmlFor={`tone-${clientId}`}
              className="text-sm font-semibold text-[#f4f4f8]"
            >
              {BRAND_WORKSPACE_LABELS.toneOfVoiceLabel}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]">
              <input
                type="checkbox"
                checked={Boolean(selectedPdfBlocks["manual-marca:tone"])}
                onChange={() => onTogglePdfBlock("manual-marca:tone")}
                className="h-3.5 w-3.5 rounded border-white/25 bg-[#0b0b12] accent-[#b8ff1f]"
              />
              Incluir en PDF
            </label>
          </div>
          <span className="text-xs tabular-nums text-[#b4b4c4]/60">
            {toneOfVoice.length.toLocaleString("es-AR")} /{" "}
            {MAX_TONE_OF_VOICE_CHARS.toLocaleString("es-AR")}
          </span>
        </div>
        <textarea
          id={`tone-${clientId}`}
          rows={3}
          value={toneOfVoice}
          onChange={(e) => onChangeToneOfVoice(e.target.value)}
          disabled={!canEdit}
          maxLength={MAX_TONE_OF_VOICE_CHARS}
          placeholder={BRAND_WORKSPACE_LABELS.toneOfVoicePlaceholder}
          className="w-full rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
        />
      </div>

      {/* Objetivos mensuales */}
      <div className="rounded-xl border border-white/10 bg-[#14141d] p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <label
              htmlFor={`goals-${clientId}`}
              className="text-sm font-semibold text-[#f4f4f8]"
            >
              {BRAND_WORKSPACE_LABELS.monthlyGoalsLabel}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]">
              <input
                type="checkbox"
                checked={Boolean(selectedPdfBlocks["manual-marca:goals"])}
                onChange={() => onTogglePdfBlock("manual-marca:goals")}
                className="h-3.5 w-3.5 rounded border-white/25 bg-[#0b0b12] accent-[#b8ff1f]"
              />
              Incluir en PDF
            </label>
          </div>
          <span className="text-xs tabular-nums text-[#b4b4c4]/60">
            {monthlyGoals.length.toLocaleString("es-AR")} /{" "}
            {MAX_MONTHLY_GOALS_CHARS.toLocaleString("es-AR")}
          </span>
        </div>
        <textarea
          id={`goals-${clientId}`}
          rows={4}
          value={monthlyGoals}
          onChange={(e) => onChangeMonthlyGoals(e.target.value)}
          disabled={!canEdit}
          maxLength={MAX_MONTHLY_GOALS_CHARS}
          placeholder={BRAND_WORKSPACE_LABELS.monthlyGoalsPlaceholder}
          className="w-full rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
        />
      </div>

      {/* Manual de marca completo */}
      <div className="rounded-xl border border-white/10 bg-[#14141d] p-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <label
              htmlFor={`guidelines-${clientId}`}
              className="text-sm font-semibold text-[#f4f4f8]"
            >
              {BRAND_WORKSPACE_LABELS.guidelinesLabel}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#b4b4c4] hover:text-[#f4f4f8]">
              <input
                type="checkbox"
                checked={Boolean(selectedPdfBlocks["manual-marca:guidelines"])}
                onChange={() => onTogglePdfBlock("manual-marca:guidelines")}
                className="h-3.5 w-3.5 rounded border-white/25 bg-[#0b0b12] accent-[#b8ff1f]"
              />
              Incluir en PDF
            </label>
          </div>
          <span className="text-xs tabular-nums text-[#b4b4c4]/60">
            {brandGuidelinesText.length.toLocaleString("es-AR")} /{" "}
            {MAX_BRAND_GUIDELINES_CHARS.toLocaleString("es-AR")}
          </span>
        </div>
        <textarea
          id={`guidelines-${clientId}`}
          rows={10}
          value={brandGuidelinesText}
          onChange={(e) => onChangeBrandGuidelinesText(e.target.value)}
          disabled={!canEdit}
          maxLength={MAX_BRAND_GUIDELINES_CHARS}
          placeholder={BRAND_WORKSPACE_LABELS.guidelinesPlaceholder}
          className="w-full rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2.5 text-sm leading-relaxed text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#101017] disabled:text-[#b4b4c4]/70"
        />
      </div>
    </div>
  );
}
