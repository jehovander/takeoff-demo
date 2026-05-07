"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Language = "en" | "es";

const STORAGE_KEY = "takeoff-demo-lang";

type Dictionary = {
  badge: string;
  title: string;
  subtitle: string;
  upload: {
    primary: string;
    hint: string;
    invalidType: string;
    fileLabel: string;
  };
  buttons: {
    analyze: string;
    reanalyze: string;
    export: string;
    sourceCode: string;
  };
  loading: {
    title: string;
    subtitle: string;
  };
  error: {
    title: string;
  };
  results: {
    heading: string;
    summary: string;
    totalElements: string;
    totalArea: string;
    quantities: string;
    rooms: string;
    notes: string;
  };
  elementTypes: {
    wall: string;
    door: string;
    window: string;
    fixture: string;
    room: string;
    stair: string;
    column: string;
    other: string;
  };
  footer: {
    by: string;
    use: string;
  };
};

const en: Dictionary = {
  badge: "Demo · Llama Vision via Groq",
  title: "AI Construction Takeoff",
  subtitle:
    "Upload an architectural blueprint and get a structured estimate of elements, quantities, and areas. Built with Next.js, TypeScript, and open-source vision models served by Groq.",
  upload: {
    primary: "Drag a blueprint or click to upload",
    hint: "PNG, JPG or WEBP — up to 6 MB",
    invalidType: "Please upload an image (PNG, JPG or WEBP).",
    fileLabel: "Loaded blueprint",
  },
  buttons: {
    analyze: "Analyze blueprint",
    reanalyze: "Re-analyze in English",
    export: "Export JSON",
    sourceCode: "View source",
  },
  loading: {
    title: "Analyzing blueprint…",
    subtitle: "Identifying elements and measuring areas",
  },
  error: {
    title: "Could not process the blueprint",
  },
  results: {
    heading: "Analysis results",
    summary: "Summary",
    totalElements: "Detected elements",
    totalArea: "Estimated total area",
    quantities: "Quantities",
    rooms: "Rooms",
    notes: "Notes",
  },
  elementTypes: {
    wall: "Walls",
    door: "Doors",
    window: "Windows",
    fixture: "Fixtures",
    room: "Rooms",
    stair: "Stairs",
    column: "Columns",
    other: "Other",
  },
  footer: {
    by: "Demo by",
    use: "Use case: AI-assisted construction takeoffs.",
  },
};

const es: Dictionary = {
  badge: "Demo · Llama Vision con Groq",
  title: "Construction Takeoff con IA",
  subtitle:
    "Sube un plano arquitectónico y obtén un estimado estructurado de elementos, cantidades y áreas. Construido con Next.js, TypeScript y modelos de visión open-source servidos por Groq.",
  upload: {
    primary: "Arrastra un plano o haz click para subirlo",
    hint: "PNG, JPG o WEBP — hasta 6 MB",
    invalidType: "Por favor sube una imagen (PNG, JPG o WEBP).",
    fileLabel: "Plano cargado",
  },
  buttons: {
    analyze: "Analizar plano",
    reanalyze: "Re-analizar en español",
    export: "Exportar JSON",
    sourceCode: "Ver código",
  },
  loading: {
    title: "Analizando plano…",
    subtitle: "Identificando elementos y midiendo áreas",
  },
  error: {
    title: "No se pudo procesar el plano",
  },
  results: {
    heading: "Resultados del análisis",
    summary: "Resumen",
    totalElements: "Elementos detectados",
    totalArea: "Área total estimada",
    quantities: "Cantidades",
    rooms: "Habitaciones",
    notes: "Notas",
  },
  elementTypes: {
    wall: "Paredes",
    door: "Puertas",
    window: "Ventanas",
    fixture: "Instalaciones",
    room: "Habitaciones",
    stair: "Escaleras",
    column: "Columnas",
    other: "Otros",
  },
  footer: {
    by: "Demo por",
    use: "Caso de uso: takeoffs de construcción asistidos por IA.",
  },
};

const dictionaries: Record<Language, Dictionary> = { en, es };

interface LangContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggle: () => void;
  t: Dictionary;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "es") {
      setLangState(stored);
    } else if (typeof navigator !== "undefined" && navigator.language.startsWith("es")) {
      setLangState("es");
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const toggle = useCallback(() => {
    setLang(lang === "en" ? "es" : "en");
  }, [lang, setLang]);

  const value = useMemo<LangContextValue>(
    () => ({ lang, setLang, toggle, t: dictionaries[lang] }),
    [lang, setLang, toggle]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
