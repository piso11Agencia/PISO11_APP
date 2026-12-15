import { NextResponse } from "next/server";
import {
  AssignmentError,
  listAssignments,
  replaceClientAssignments,
  replaceUserAssignments,
} from "@/lib/rbac/assignments";
import {
  assignmentsQuerySchema,
  replaceAssignmentsSchema,
} from "@/lib/schemas/rbac";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

function handleError(error: unknown): NextResponse {
  if (error instanceof AssignmentError) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: error.status }
    );
  }
  return handleServerAuthError(error);
}

export async function GET(request: Request) {
  try {
    await requireSuperAdminUser(request);

    const params = new URL(request.url).searchParams;
    const parsed = assignmentsQuerySchema.safeParse({
      userId: params.get("userId") ?? undefined,
      clientId: params.get("clientId") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Parámetros inválidos.",
        },
        { status: 400 }
      );
    }

    const assignments = await listAssignments(parsed.data);
    return NextResponse.json({ ok: true, assignments });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const actor = await requireSuperAdminUser(request);

    const body = await request.json().catch(() => null);
    const parsed = replaceAssignmentsSchema.safeParse(body);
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

    const input = parsed.data;
    if (input.mode === "byUser") {
      await replaceUserAssignments(input.userId, input.clientIds, {
        actorId: actor.userId,
      });
      const assignments = await listAssignments({ userId: input.userId });
      return NextResponse.json({ ok: true, assignments });
    }

    await replaceClientAssignments(input.clientId, input.userIds, {
      actorId: actor.userId,
    });
    const assignments = await listAssignments({ clientId: input.clientId });
    return NextResponse.json({ ok: true, assignments });
  } catch (error) {
    return handleError(error);
  }
}
