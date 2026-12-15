import { connection, NextResponse } from "next/server";
import { getAvailableModelsForUser } from "@/lib/ai/providers";
import {
  handleServerAuthError,
  requireModuleAccess,
} from "@/lib/server-auth";

export async function GET(request: Request) {
  await connection();
  try {
    await requireModuleAccess(request, "chats", "view");
    const models = await getAvailableModelsForUser();
    return NextResponse.json({
      ok: true,
      models,
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
