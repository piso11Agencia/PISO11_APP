import { NextResponse } from "next/server";
import {
  createDefaultServiceContract,
  createDefaultSheetsMap,
} from "@/constants/workspace-sheets";
import { getAdminDb } from "@/lib/firebase-admin";
import { getPermissionMapForRole } from "@/lib/rbac/permissions";
import {
  brandWorkspaceInputSchema,
  serviceContractSchema,
  workspaceSheetDataSchema,
} from "@/lib/schemas/brand-workspace";
import { handleServerAuthError, requireClientAccess } from "@/lib/server-auth";
import type {
  BrandWorkspaceRecord,
  ServiceContractData,
  WorkspaceSheetData,
} from "@/types/brand-workspace";

interface RouteContext {
  params: Promise<{ clientId: string }>;
}

function normalizeServiceContract(raw: unknown): ServiceContractData {
  const defaults = createDefaultServiceContract();
  const parsed = serviceContractSchema.safeParse(raw);
  if (!parsed.success) {
    return defaults;
  }
  return {
    adminFields: {
      ...defaults.adminFields,
      ...parsed.data.adminFields,
    },
    items: parsed.data.items,
  };
}

function normalizeSheets(raw: unknown): Record<string, WorkspaceSheetData> {
  const merged = createDefaultSheetsMap();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return merged;
  }

  for (const [sheetId, rawSheet] of Object.entries(
    raw as Record<string, unknown>
  )) {
    const parsed = workspaceSheetDataSchema.safeParse(rawSheet);
    if (!parsed.success) continue;

    const existing = merged[sheetId] ?? { blocks: {} };
    merged[sheetId] = {
      blocks: {
        ...existing.blocks,
        ...parsed.data.blocks,
      },
    };
  }

  return merged;
}

function toBrandWorkspaceRecord(
  clientId: string,
  data?: Record<string, unknown>
): BrandWorkspaceRecord {
  return {
    clientId,
    brandGuidelinesText:
      typeof data?.brandGuidelinesText === "string"
        ? data.brandGuidelinesText
        : "",
    toneOfVoice:
      typeof data?.toneOfVoice === "string" ? data.toneOfVoice : "",
    monthlyGoals:
      typeof data?.monthlyGoals === "string" ? data.monthlyGoals : "",
    serviceContract: normalizeServiceContract(data?.serviceContract),
    sheets: normalizeSheets(data?.sheets),
    updatedAt: typeof data?.updatedAt === "string" ? data.updatedAt : "",
    updatedBy: typeof data?.updatedBy === "string" ? data.updatedBy : "",
  };
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        result[k] = stripUndefinedDeep(v);
      }
    }
    return result as T;
  }
  return value;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { clientId: rawClientId } = await context.params;
    const { user, clientId, clientName } = await requireClientAccess(
      request,
      rawClientId,
      { moduleKey: "marcas", action: "view" }
    );

    const canEdit =
      user.role === "SUPERADMIN"
        ? true
        : (await getPermissionMapForRole(user.role)).marcas.canEdit === true;

    const docSnap = await getAdminDb()
      .collection("brandWorkspaces")
      .doc(clientId)
      .get();

    const workspace = toBrandWorkspaceRecord(
      clientId,
      docSnap.exists ? (docSnap.data() as Record<string, unknown>) : undefined
    );

    return NextResponse.json({
      ok: true,
      clientName,
      canEdit,
      workspace,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { clientId: rawClientId } = await context.params;
    const { user, clientId } = await requireClientAccess(request, rawClientId, {
      moduleKey: "marcas",
      action: "edit",
    });

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "El cuerpo de la solicitud debe ser JSON válido." },
        { status: 400 }
      );
    }

    const parsed = brandWorkspaceInputSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos para el workspace de marca.",
        },
        { status: 400 }
      );
    }

    const docRef = getAdminDb().collection("brandWorkspaces").doc(clientId);
    const existingSnap = await docRef.get();
    const existing = toBrandWorkspaceRecord(
      clientId,
      existingSnap.exists
        ? (existingSnap.data() as Record<string, unknown>)
        : undefined
    );

    const mergedSheets: Record<string, WorkspaceSheetData> = {
      ...existing.sheets,
    };
    if (parsed.data.sheets) {
      for (const [sheetId, incomingSheet] of Object.entries(
        parsed.data.sheets
      )) {
        const prevSheet = mergedSheets[sheetId] ?? { blocks: {} };
        mergedSheets[sheetId] = {
          blocks: {
            ...prevSheet.blocks,
            ...incomingSheet.blocks,
          },
        };
      }
    }

    const serviceContract: ServiceContractData = parsed.data.serviceContract
      ? {
          adminFields: {
            ...existing.serviceContract.adminFields,
            ...parsed.data.serviceContract.adminFields,
          },
          items: parsed.data.serviceContract.items,
        }
      : existing.serviceContract;

    const workspace: BrandWorkspaceRecord = stripUndefinedDeep({
      clientId,
      brandGuidelinesText:
        parsed.data.brandGuidelinesText ?? existing.brandGuidelinesText,
      toneOfVoice: parsed.data.toneOfVoice ?? existing.toneOfVoice,
      monthlyGoals: parsed.data.monthlyGoals ?? existing.monthlyGoals,
      serviceContract,
      sheets: mergedSheets,
      updatedAt: new Date().toISOString(),
      updatedBy: user.email || user.uid,
    });

    await docRef.set(workspace);

    return NextResponse.json({
      ok: true,
      workspace,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
