import { NextRequest, NextResponse } from "next/server";
import { analyzeBlueprint } from "@/lib/groq-client";
import type { AnalyzeErrorResponse, Lang } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BASE64_BYTES = 8 * 1024 * 1024; // ~8MB after base64 → ~6MB raw

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, mimeType, lang } = body ?? {};

    if (typeof imageBase64 !== "string" || typeof mimeType !== "string") {
      return errorResponse("Bad request", "imageBase64 and mimeType required", 400);
    }

    if (imageBase64.length > MAX_BASE64_BYTES) {
      return errorResponse(
        "Image too large",
        "Maximum image size is approximately 6MB.",
        413
      );
    }

    if (!/^image\/(png|jpe?g|webp)$/.test(mimeType)) {
      return errorResponse(
        "Unsupported media type",
        "Only PNG, JPG and WEBP images are supported.",
        415
      );
    }

    const safeLang: Lang = lang === "es" ? "es" : "en";
    const result = await analyzeBlueprint(imageBase64, mimeType, safeLang);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/analyze] error:", message);
    return errorResponse("Analysis failed", message, 500);
  }
}

function errorResponse(error: string, detail: string, status: number) {
  const payload: AnalyzeErrorResponse = { error, detail };
  return NextResponse.json(payload, { status });
}
