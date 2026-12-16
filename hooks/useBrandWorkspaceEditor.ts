"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { BRAND_WORKSPACE_ERRORS } from "@/constants/brand-workspace";
import {
  WORKSPACE_SHEETS_BY_ID,
  WORKSPACE_SHEETS_CATALOG,
  createDefaultServiceContract,
  createDefaultSheetData,
  createDefaultSheetsMap,
} from "@/constants/workspace-sheets";
import { parseExcelForSheet } from "@/lib/brands/excel-importer";
import {
  exportWorkspaceToPdf,
  getAllPdfBlockKeys,
} from "@/lib/brands/workspace-pdf";
import { getFirebaseAuth } from "@/lib/firebase/client";
import {
  brandWorkspaceInputSchema,
  pdfFileMetadataSchema,
} from "@/lib/schemas/brand-workspace";
import type {
  BrandPdfImportMode,
  BrandPdfParseResponse,
  BrandWorkspaceApiError,
  BrandWorkspaceGetResponse,
  BrandWorkspacePutResponse,
  BrandWorkspaceRecord,
  ExcelImportPreview,
  PdfBlockSelection,
  PendingPdfImport,
  ServiceContractData,
  ServiceContractItem,
  WorkspaceBlockData,
  WorkspaceSheetData,
} from "@/types/brand-workspace";

async function getAuthToken(): Promise<string> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error(BRAND_WORKSPACE_ERRORS.unauthenticated);
  }
  return user.getIdToken();
}

async function readErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const body = (await response.json()) as BrandWorkspaceApiError;
    if (typeof body?.error === "string" && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Ignorar errores al parsear respuestas no JSON
  }
  return fallback;
}

async function fetchBrandWorkspace(
  clientId: string
): Promise<BrandWorkspaceGetResponse> {
  const token = await getAuthToken();
  const response = await fetch(`/api/brands/${encodeURIComponent(clientId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, BRAND_WORKSPACE_ERRORS.loadFailed)
    );
  }

  return (await response.json()) as BrandWorkspaceGetResponse;
}

function mergeServiceContract(
  incoming?: ServiceContractData
): ServiceContractData {
  const defaults = createDefaultServiceContract();
  if (!incoming) return defaults;
  return {
    adminFields: {
      ...defaults.adminFields,
      ...(incoming.adminFields ?? {}),
    },
    items: Array.isArray(incoming.items) ? incoming.items : [],
  };
}

function mergeSheets(
  incoming?: Record<string, WorkspaceSheetData>
): Record<string, WorkspaceSheetData> {
  const defaults = createDefaultSheetsMap();
  if (!incoming) return defaults;

  const merged: Record<string, WorkspaceSheetData> = {};
  for (const sheetId of Object.keys(defaults)) {
    const defBlocks = defaults[sheetId].blocks;
    const incBlocks = incoming[sheetId]?.blocks ?? {};
    const blocks: Record<string, WorkspaceBlockData> = {};

    for (const blockId of Object.keys(defBlocks)) {
      blocks[blockId] = incBlocks[blockId] ?? defBlocks[blockId];
    }

    merged[sheetId] = { blocks };
  }

  return merged;
}

function buildInitialPdfSelection(): PdfBlockSelection {
  const selection: PdfBlockSelection = {};
  for (const key of getAllPdfBlockKeys()) {
    selection[key] = true;
  }
  return selection;
}

function makeRowId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useBrandWorkspaceEditor(
  clientId: string,
  onSaved?: (workspace: BrandWorkspaceRecord) => void
) {
  const [clientName, setClientName] = useState("");
  const [canEdit, setCanEdit] = useState(false);
  const [activeSheetId, setActiveSheetId] = useState<string>(
    WORKSPACE_SHEETS_CATALOG[0]?.sheetId ?? "servicios-contratados"
  );

  const [toneOfVoice, setToneOfVoice] = useState("");
  const [monthlyGoals, setMonthlyGoals] = useState("");
  const [brandGuidelinesText, setBrandGuidelinesText] = useState("");
  const [serviceContract, setServiceContract] = useState<ServiceContractData>(
    createDefaultServiceContract
  );
  const [sheets, setSheets] = useState<Record<string, WorkspaceSheetData>>(
    createDefaultSheetsMap
  );
  const [updatedAt, setUpdatedAt] = useState("");
  const [updatedBy, setUpdatedBy] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importingPdf, setImportingPdf] = useState(false);
  const [importingExcel, setImportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pendingPdfImport, setPendingPdfImport] =
    useState<PendingPdfImport | null>(null);
  const [pendingExcelImport, setPendingExcelImport] =
    useState<ExcelImportPreview | null>(null);
  const [selectedPdfBlocks, setSelectedPdfBlocks] = useState<PdfBlockSelection>(
    buildInitialPdfSelection
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const excelInputRef = useRef<HTMLInputElement | null>(null);
  const onSavedRef = useRef(onSaved);

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  const applyLoadedPayload = useCallback(
    (payload: BrandWorkspaceGetResponse) => {
      setClientName(payload.clientName);
      setCanEdit(Boolean(payload.canEdit));
      setToneOfVoice(payload.workspace.toneOfVoice);
      setMonthlyGoals(payload.workspace.monthlyGoals);
      setBrandGuidelinesText(payload.workspace.brandGuidelinesText);
      setServiceContract(mergeServiceContract(payload.workspace.serviceContract));
      setSheets(mergeSheets(payload.workspace.sheets));
      setUpdatedAt(payload.workspace.updatedAt);
      setUpdatedBy(payload.workspace.updatedBy);
      setError(null);
    },
    []
  );

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const payload = await fetchBrandWorkspace(clientId);
      applyLoadedPayload(payload);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : BRAND_WORKSPACE_ERRORS.loadFailed
      );
    } finally {
      setLoading(false);
    }
  }, [clientId, applyLoadedPayload]);

  useEffect(() => {
    let cancelled = false;
    fetchBrandWorkspace(clientId)
      .then((payload) => {
        if (!cancelled) applyLoadedPayload(payload);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : BRAND_WORKSPACE_ERRORS.loadFailed
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId, applyLoadedPayload]);

  const handleSave = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!canEdit) {
      setError(BRAND_WORKSPACE_ERRORS.readOnly);
      return;
    }

    setError(null);
    setSuccessMessage(null);

    const parsed = brandWorkspaceInputSchema.safeParse({
      brandGuidelinesText,
      toneOfVoice,
      monthlyGoals,
      serviceContract,
      sheets,
    });

    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? BRAND_WORKSPACE_ERRORS.saveFailed
      );
      return;
    }

    setSaving(true);
    try {
      const token = await getAuthToken();
      const response = await fetch(
        `/api/brands/${encodeURIComponent(clientId)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(parsed.data),
        }
      );

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(response, BRAND_WORKSPACE_ERRORS.saveFailed)
        );
      }

      const payload = (await response.json()) as BrandWorkspacePutResponse;
      setToneOfVoice(payload.workspace.toneOfVoice);
      setMonthlyGoals(payload.workspace.monthlyGoals);
      setBrandGuidelinesText(payload.workspace.brandGuidelinesText);
      setServiceContract(mergeServiceContract(payload.workspace.serviceContract));
      setSheets(mergeSheets(payload.workspace.sheets));
      setUpdatedAt(payload.workspace.updatedAt);
      setUpdatedBy(payload.workspace.updatedBy);
      setSuccessMessage("Cambios guardados en el workspace de marca.");
      onSavedRef.current?.(payload.workspace);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : BRAND_WORKSPACE_ERRORS.saveFailed
      );
    } finally {
      setSaving(false);
    }
  };

  // --- Service Contract Handlers ---
  const updateAdminField = useCallback((field: string, value: string) => {
    setServiceContract((prev) => ({
      ...prev,
      adminFields: {
        ...prev.adminFields,
        [field]: value,
      },
    }));
  }, []);

  const addServiceItem = useCallback(() => {
    const newItem: ServiceContractItem = {
      id: makeRowId("svc"),
      catalogPlanId: "",
      name: "",
      amount: null,
      currency: "ARS",
      period: "",
      notes: "",
    };
    setServiceContract((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  }, []);

  const updateServiceItem = useCallback(
    (id: string, patch: Partial<ServiceContractItem>) => {
      setServiceContract((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const removeServiceItem = useCallback((id: string) => {
    setServiceContract((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  }, []);

  // --- Configurable Sheets Handlers ---
  const updateSheetBlock = useCallback(
    (
      sheetId: string,
      blockId: string,
      updater: (current: WorkspaceBlockData) => WorkspaceBlockData
    ) => {
      setSheets((prev) => {
        const sheet = prev[sheetId] ?? createDefaultSheetData(sheetId);
        const currentBlock = sheet.blocks[blockId];
        if (!currentBlock) return prev;
        return {
          ...prev,
          [sheetId]: {
            ...sheet,
            blocks: {
              ...sheet.blocks,
              [blockId]: updater(currentBlock),
            },
          },
        };
      });
    },
    []
  );

  const updateKvRow = useCallback(
    (
      sheetId: string,
      blockId: string,
      rowId: string,
      patch: { label?: string; value?: string }
    ) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "kv") return block;
        return {
          ...block,
          rows: block.rows.map((row) =>
            row.id === rowId ? { ...row, ...patch } : row
          ),
        };
      });
    },
    [updateSheetBlock]
  );

  const addKvRow = useCallback(
    (sheetId: string, blockId: string) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "kv") return block;
        return {
          ...block,
          rows: [
            ...block.rows,
            { id: makeRowId("kv"), label: "", value: "" },
          ],
        };
      });
    },
    [updateSheetBlock]
  );

  const removeKvRow = useCallback(
    (sheetId: string, blockId: string, rowId: string) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "kv") return block;
        return {
          ...block,
          rows: block.rows.filter((row) => row.id !== rowId),
        };
      });
    },
    [updateSheetBlock]
  );

  const addTableRow = useCallback(
    (sheetId: string, blockId: string) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "table") return block;
        const emptyCells: Record<string, string> = {};
        for (const col of block.columns) {
          emptyCells[col] = "";
        }
        return {
          ...block,
          rows: [
            ...block.rows,
            { id: makeRowId("row"), cells: emptyCells },
          ],
        };
      });
    },
    [updateSheetBlock]
  );

  const updateTableCell = useCallback(
    (
      sheetId: string,
      blockId: string,
      rowId: string,
      column: string,
      value: string
    ) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "table") return block;
        return {
          ...block,
          rows: block.rows.map((row) =>
            row.id === rowId
              ? { ...row, cells: { ...row.cells, [column]: value } }
              : row
          ),
        };
      });
    },
    [updateSheetBlock]
  );

  const removeTableRow = useCallback(
    (sheetId: string, blockId: string, rowId: string) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "table") return block;
        return {
          ...block,
          rows: block.rows.filter((row) => row.id !== rowId),
        };
      });
    },
    [updateSheetBlock]
  );

  const updateRichText = useCallback(
    (sheetId: string, blockId: string, text: string) => {
      updateSheetBlock(sheetId, blockId, (block) => {
        if (block.type !== "richText") return block;
        return { ...block, text };
      });
    },
    [updateSheetBlock]
  );

  // --- PDF Selection & Export ---
  const togglePdfBlock = useCallback((key: string) => {
    setSelectedPdfBlocks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const selectAllPdfBlocks = useCallback(() => {
    setSelectedPdfBlocks(buildInitialPdfSelection());
  }, []);

  const deselectAllPdfBlocks = useCallback(() => {
    const cleared: PdfBlockSelection = {};
    for (const key of getAllPdfBlockKeys()) {
      cleared[key] = false;
    }
    setSelectedPdfBlocks(cleared);
  }, []);

  const selectedPdfCount = useMemo(
    () => Object.values(selectedPdfBlocks).filter(Boolean).length,
    [selectedPdfBlocks]
  );

  const handleExportPdf = useCallback(async () => {
    if (selectedPdfCount === 0) {
      setError(BRAND_WORKSPACE_ERRORS.pdfNoSelection);
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setExportingPdf(true);
    try {
      await exportWorkspaceToPdf({
        clientName,
        updatedAt,
        serviceContract,
        sheets,
        toneOfVoice,
        monthlyGoals,
        brandGuidelinesText,
        selectedBlocks: selectedPdfBlocks,
      });
      setSuccessMessage("PDF del workspace exportado correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : BRAND_WORKSPACE_ERRORS.pdfExportFailed
      );
    } finally {
      setExportingPdf(false);
    }
  }, [
    selectedPdfCount,
    clientName,
    updatedAt,
    serviceContract,
    sheets,
    toneOfVoice,
    monthlyGoals,
    brandGuidelinesText,
    selectedPdfBlocks,
  ]);

  // --- Excel / CSV Import ---
  const triggerExcelPicker = useCallback(() => {
    if (!canEdit) return;
    setError(null);
    setSuccessMessage(null);
    excelInputRef.current?.click();
  }, [canEdit]);

  const handleExcelSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !canEdit) return;

    setError(null);
    setSuccessMessage(null);
    setImportingExcel(true);
    try {
      const preview = await parseExcelForSheet(file, activeSheetId);
      setPendingExcelImport(preview);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : BRAND_WORKSPACE_ERRORS.excelFailed
      );
    } finally {
      setImportingExcel(false);
    }
  };

  const applyExcelImport = useCallback(
    (mode: BrandPdfImportMode) => {
      if (!pendingExcelImport) return;
      const preview = pendingExcelImport;

      if (preview.kind === "serviceContractItems" && preview.serviceItems) {
        setServiceContract((prev) => ({
          ...prev,
          items:
            mode === "replace"
              ? preview.serviceItems!
              : [...prev.items, ...preview.serviceItems!],
        }));
      } else if (
        preview.kind === "table" &&
        preview.targetBlockId &&
        preview.tableRows
      ) {
        updateSheetBlock(preview.targetSheetId, preview.targetBlockId, (block) => {
          if (block.type !== "table") return block;
          return {
            ...block,
            rows:
              mode === "replace"
                ? preview.tableRows!
                : [...block.rows, ...preview.tableRows!],
          };
        });
      } else if (
        preview.kind === "kv" &&
        preview.targetBlockId &&
        preview.kvRows
      ) {
        updateSheetBlock(preview.targetSheetId, preview.targetBlockId, (block) => {
          if (block.type !== "kv") return block;
          return {
            ...block,
            rows:
              mode === "replace"
                ? preview.kvRows!
                : [...block.rows, ...preview.kvRows!],
          };
        });
      }

      setSuccessMessage(
        `Datos importados desde ${preview.fileName} en ${preview.targetLabel}. Guardá los cambios para confirmar.`
      );
      setPendingExcelImport(null);
    },
    [pendingExcelImport, updateSheetBlock]
  );

  const cancelExcelImport = useCallback(() => {
    setPendingExcelImport(null);
  }, []);

  // --- Manual de Marca PDF Import ---
  const triggerPdfPicker = () => {
    if (!canEdit) return;
    setError(null);
    setSuccessMessage(null);
    fileInputRef.current?.click();
  };

  const handlePdfSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !canEdit) return;

    setError(null);
    setSuccessMessage(null);

    const metaCheck = pdfFileMetadataSchema.safeParse({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!metaCheck.success) {
      setError(
        metaCheck.error.issues[0]?.message ?? BRAND_WORKSPACE_ERRORS.pdfFailed
      );
      return;
    }

    setImportingPdf(true);
    try {
      const token = await getAuthToken();
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `/api/brands/${encodeURIComponent(clientId)}/parse-pdf`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(response, BRAND_WORKSPACE_ERRORS.pdfFailed)
        );
      }

      const payload = (await response.json()) as BrandPdfParseResponse;

      if (brandGuidelinesText.trim()) {
        setPendingPdfImport({
          extractedText: payload.extractedText,
          pageCount: payload.pageCount,
          fileName: file.name,
        });
        return;
      }

      setBrandGuidelinesText(payload.extractedText);
      const pagesLabel =
        payload.pageCount != null ? ` (${payload.pageCount} páginas)` : "";
      setSuccessMessage(
        `Texto importado desde ${file.name}${pagesLabel}. Guardá los cambios para confirmar.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : BRAND_WORKSPACE_ERRORS.pdfFailed
      );
    } finally {
      setImportingPdf(false);
    }
  };

  const applyPdfImport = (mode: BrandPdfImportMode) => {
    if (!pendingPdfImport) return;
    if (mode === "replace") {
      setBrandGuidelinesText(pendingPdfImport.extractedText);
    } else {
      setBrandGuidelinesText((prev) =>
        prev.trim()
          ? `${prev.trim()}\n\n${pendingPdfImport.extractedText}`
          : pendingPdfImport.extractedText
      );
    }
    const pagesLabel =
      pendingPdfImport.pageCount != null
        ? ` (${pendingPdfImport.pageCount} páginas)`
        : "";
    setSuccessMessage(
      `Texto ${mode === "replace" ? "reemplazado" : "anexado"} desde ${pendingPdfImport.fileName}${pagesLabel}. Guardá los cambios para confirmar.`
    );
    setPendingPdfImport(null);
  };

  const cancelPdfImport = () => {
    setPendingPdfImport(null);
  };

  const activeSheet =
    WORKSPACE_SHEETS_BY_ID[activeSheetId] ?? WORKSPACE_SHEETS_CATALOG[0];

  return {
    clientName,
    canEdit,
    activeSheetId,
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
    reload: loadWorkspace,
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
  };
}
