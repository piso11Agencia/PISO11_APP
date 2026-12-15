import { NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";
import {
  normalizeExtractedPdfText,
  pdfFileMetadataSchema,
} from "@/lib/schemas/brand-workspace";
import {
  handleServerAuthError,
  requireClientAccess,
  ServerAuthError,
} from "@/lib/server-auth";

interface RouteContext {
  params: Promise<{ clientId: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { clientId: rawClientId } = await context.params;
    await requireClientAccess(request, rawClientId, {
      moduleKey: "marcas",
      action: "edit",
    });

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Se esperaba multipart/form-data con el archivo PDF." },
        { status: 400 }
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Adjuntá un archivo PDF en el campo 'file'." },
        { status: 400 }
      );
    }

    const meta = pdfFileMetadataSchema.safeParse({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!meta.success) {
      return NextResponse.json(
        {
          ok: false,
          error: meta.error.issues[0]?.message ?? "Archivo PDF inválido.",
        },
        { status: 400 }
      );
    }

    const data = new Uint8Array(await file.arrayBuffer());
    const parser = new PDFParse({ data });

    try {
      const result = await parser.getText();
      const extractedText = normalizeExtractedPdfText(result.text ?? "");

      if (!extractedText) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "No se pudo extraer texto legible del PDF (puede estar escaneado como imagen).",
          },
          { status: 422 }
        );
      }

      return NextResponse.json({
        ok: true,
        extractedText,
        pageCount: typeof result.total === "number" ? result.total : undefined,
      });
    } catch (parseErr) {
      if (parseErr instanceof ServerAuthError) throw parseErr;
      return NextResponse.json(
        {
          ok: false,
          error: "No se pudo procesar el archivo PDF. Verificá que no esté dañado o protegido.",
        },
        { status: 422 }
      );
    } finally {
      await parser.destroy().catch(() => {});
    }
  } catch (error) {
    return handleServerAuthError(error);
  }
}
