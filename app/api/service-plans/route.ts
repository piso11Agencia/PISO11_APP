import { NextResponse } from "next/server";
import { servicePlanInputSchema } from "@/lib/schemas/service-plans";
import { handleServerAuthError, requireModuleAccess } from "@/lib/server-auth";
import { createServicePlan, listServicePlans } from "@/lib/services/service-plans";

export async function GET(request: Request) {
  try {
    await requireModuleAccess(request, "planes", "view");
    const activeOnly =
      new URL(request.url).searchParams.get("activeOnly") === "true";
    const plans = await listServicePlans({ activeOnly });
    return NextResponse.json({ ok: true, plans });
  } catch (error) {
    return handleServerAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireModuleAccess(request, "planes", "edit");

    const body = await request.json().catch(() => null);
    const parsed = servicePlanInputSchema.safeParse(body);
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

    const plan = await createServicePlan(
      parsed.data,
      user.email || user.userId
    );
    return NextResponse.json({ ok: true, plan }, { status: 201 });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
