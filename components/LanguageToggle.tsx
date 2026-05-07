"use client";

import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function LanguageToggle() {
  const { lang, toggle } = useLang();
  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
      aria-label={lang === "en" ? "Switch to Spanish" : "Switch to English"}
    >
      <Languages className="w-3.5 h-3.5" />
      <span className="font-mono uppercase">{lang === "en" ? "EN" : "ES"}</span>
    </button>
  );
}
