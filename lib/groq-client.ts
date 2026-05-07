import Groq from "groq-sdk";
import type { Lang, TakeoffResult } from "./types";

const VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";

function systemInstructions(lang: Lang): string {
  const languageDirective =
    lang === "es"
      ? "Responde en español los campos `summary`, `label`, `notes` y `name` de habitaciones."
      : "Reply in English for the `summary`, `label`, `notes` and room `name` fields.";

  return `You are an expert assistant for construction takeoffs.
Your job: analyze an architectural blueprint or floor plan image and extract a
structured quantity estimate that a contractor could use as a starting point.

Return ONLY valid JSON, no markdown fences, no commentary. Use this exact shape:

{
  "summary": "1-2 sentence description of the plan",
  "elements": [
    {
      "type": "wall" | "door" | "window" | "fixture" | "room" | "stair" | "column" | "other",
      "label": "specific description (e.g. 'interior partition wall', 'sliding glass door')",
      "count": number,
      "approximateMeasurements": "optional, e.g. '3.5m x 4m' or '~12m linear'",
      "notes": "optional clarification"
    }
  ],
  "estimatedAreas": {
    "totalAreaM2": number or null,
    "rooms": [
      { "name": "string", "areaM2": number or null }
    ]
  },
  "notes": "optional global observations (missing scale, image quality issues, low confidence areas)"
}

Rules:
- If the plan has no scale bar or visible dimensions, set totalAreaM2 to null and explain in notes.
- Be conservative: when uncertain, set count to your best guess and add a note.
- Group similar elements (don't list every wall segment separately — group as 'interior partition walls').
- If the image is not a blueprint/floor plan, return an empty elements array and explain in notes.
- The "type" field MUST stay in English (one of the allowed values above).
- ${languageDirective}`;
}

export async function analyzeBlueprint(
  imageBase64: string,
  mimeType: string,
  lang: Lang = "en"
): Promise<TakeoffResult> {
  const apiKey = process.env.GROK_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GROK_API_KEY env var. Add it to .env.local (Groq API key)."
    );
  }

  const client = new Groq({ apiKey });
  const start = Date.now();

  const completion = await client.chat.completions.create({
    model: VISION_MODEL,
    temperature: 0.1,
    max_tokens: 2048,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: systemInstructions(lang) },
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
            },
          },
        ],
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "";
  const parsed = safeParseJson(raw);

  return {
    ...parsed,
    meta: {
      model: VISION_MODEL,
      processingTimeMs: Date.now() - start,
    },
  };
}

function safeParseJson(raw: string): Omit<TakeoffResult, "meta"> {
  const trimmed = raw.trim().replace(/^```json\s*/i, "").replace(/```$/i, "");
  try {
    const obj = JSON.parse(trimmed);
    return {
      summary: typeof obj.summary === "string" ? obj.summary : "",
      elements: Array.isArray(obj.elements) ? obj.elements : [],
      estimatedAreas: {
        totalAreaM2:
          typeof obj.estimatedAreas?.totalAreaM2 === "number"
            ? obj.estimatedAreas.totalAreaM2
            : null,
        rooms: Array.isArray(obj.estimatedAreas?.rooms)
          ? obj.estimatedAreas.rooms
          : [],
      },
      notes: typeof obj.notes === "string" ? obj.notes : undefined,
    };
  } catch {
    return {
      summary: "Could not parse model response",
      elements: [],
      estimatedAreas: { totalAreaM2: null, rooms: [] },
      notes: `Raw response: ${raw.slice(0, 500)}`,
    };
  }
}
