import { connection, NextResponse } from "next/server";
import { queryAiUsageAnalytics } from "@/lib/ai/usage";
import { aiUsageQuerySchema } from "@/lib/schemas/ai";
import { handleServerAuthError, requireSuperAdminUser } from "@/lib/server-auth";

export async function GET(request: Request) {
  await connection();
  try {
    await requireSuperAdminUser(request);

    const { searchParams } = new URL(request.url);
    const rawParams = {
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
      providerId: searchParams.get("providerId") ?? undefined,
      userId: searchParams.get("userId") ?? undefined,
    };

    const parsed = aiUsageQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Parámetros de consulta inválidos.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const analytics = await queryAiUsageAnalytics(parsed.data);
    return NextResponse.json(analytics);
  } catch (error) {
    return handleServerAuthError(error);
  }
}
