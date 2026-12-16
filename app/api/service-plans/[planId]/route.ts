import { NextResponse } from "next/server";
import {
  servicePlanIdParamSchema,
  servicePlanUpdateSchema,
} from "@/lib/schemas/service-plans";
import { handleServerAuthError, requireModuleAccess } from "@/lib/server-auth";
import { deleteServicePlan, updateServicePlan } from "@/lib/services/service-plans";

interface RouteContext {
  params: Promise<{ planId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireModuleAccess(request, "planes", "edit");

    const { planId: rawPlanId } = await context.params;
    const idParsed = servicePlanIdParamSchema.safeParse(rawPlanId);
    if (!idParsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: idParsed.error.issues[0]?.message ?? "Identificador inválido.",
        },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = servicePlanUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Datos inválidos.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const plan = await updateServicePlan(
      idParsed.data,
      parsed.data,
      user.email || user.userId
    );
    if (!plan) {
      return NextResponse.json(
        { ok: false, error: "Plan o servicio no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, plan });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    await requireModuleAccess(request, "planes", "edit");

    const { planId: rawPlanId } = await context.params;
    const idParsed = servicePlanIdParamSchema.safeParse(rawPlanId);
    if (!idParsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: idParsed.error.issues[0]?.message ?? "Identificador inválido.",
        },
        { status: 400 }
      );
    }

    const deleted = await deleteServicePlan(idParsed.data);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Plan o servicio no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
