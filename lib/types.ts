export type ElementType =
  | "wall"
  | "door"
  | "window"
  | "fixture"
  | "room"
  | "stair"
  | "column"
  | "other";

export type Lang = "en" | "es";

export interface DetectedElement {
  type: ElementType;
  label: string;
  count: number;
  approximateMeasurements?: string;
  notes?: string;
}

export interface RoomEstimate {
  name: string;
  areaM2: number | null;
}

export interface TakeoffResult {
  summary: string;
  elements: DetectedElement[];
  estimatedAreas: {
    totalAreaM2: number | null;
    rooms: RoomEstimate[];
  };
  notes?: string;
  meta: {
    model: string;
    processingTimeMs: number;
  };
}

export interface AnalyzeRequestBody {
  imageBase64: string;
  mimeType: string;
  lang?: Lang;
}

export interface AnalyzeErrorResponse {
  error: string;
  detail?: string;
}
