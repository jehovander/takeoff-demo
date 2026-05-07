"use client";

import { useState } from "react";
import { Sparkles, AlertCircle, Code2, RefreshCw } from "lucide-react";
import FileUpload from "@/components/FileUpload";
import LoadingState from "@/components/LoadingState";
import ResultsPanel from "@/components/ResultsPanel";
import LanguageToggle from "@/components/LanguageToggle";
import { useLang } from "@/lib/i18n";
import type { TakeoffResult, AnalyzeErrorResponse, Lang } from "@/lib/types";

type Status = "idle" | "ready" | "loading" | "done" | "error";

export default function Home() {
  const { t, lang } = useLang();
  const [status, setStatus] = useState<Status>("idle");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [result, setResult] = useState<TakeoffResult | null>(null);
  const [resultLang, setResultLang] = useState<Lang | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileSelected = (file: File, dataUrl: string) => {
    const [, base64] = dataUrl.split(",");
    setImageBase64(base64);
    setMimeType(file.type);
    setStatus("ready");
    setResult(null);
    setResultLang(null);
    setErrorMsg(null);
  };

  const analyze = async () => {
    if (!imageBase64 || !mimeType) return;
    setStatus("loading");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mimeType, lang }),
      });
      if (!res.ok) {
        const err = (await res.json()) as AnalyzeErrorResponse;
        throw new Error(err.detail ?? err.error ?? `HTTP ${res.status}`);
      }
      const data = (await res.json()) as TakeoffResult;
      setResult(data);
      setResultLang(lang);
      setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
      setStatus("error");
    }
  };

  const showReanalyze = status === "done" && resultLang !== null && resultLang !== lang;

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 sm:py-16">
      <header className="mb-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-violet-300 bg-violet-500/10 border border-violet-500/30 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            {t.badge}
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <a
              href="https://github.com/jehovander/takeoff-demo"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors"
              aria-label={t.buttons.sourceCode}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{t.buttons.sourceCode}</span>
            </a>
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">
          {t.title}
        </h1>
        <p className="text-zinc-400 max-w-2xl leading-relaxed">{t.subtitle}</p>
      </header>

      <section className="space-y-6">
        <FileUpload
          onFileSelected={handleFileSelected}
          disabled={status === "loading"}
        />

        {status === "ready" && (
          <button
            onClick={analyze}
            className="w-full py-3 bg-violet-600 hover:bg-violet-500 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {t.buttons.analyze}
          </button>
        )}

        {status === "loading" && <LoadingState />}

        {status === "error" && errorMsg && (
          <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-sm">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-300 mb-1">{t.error.title}</p>
              <p className="text-red-200/70 break-words">{errorMsg}</p>
            </div>
          </div>
        )}

        {status === "done" && result && (
          <>
            {showReanalyze && (
              <button
                onClick={analyze}
                className="w-full py-2.5 bg-violet-500/10 hover:bg-violet-500/20 text-violet-200 border border-violet-500/30 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                {t.buttons.reanalyze}
              </button>
            )}
            <ResultsPanel result={result} />
          </>
        )}
      </section>

      <footer className="mt-16 pt-8 border-t border-zinc-800 text-sm text-zinc-500">
        <p>
          {t.footer.by}{" "}
          <a
            href="https://jehovander.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-300 hover:text-violet-300 transition-colors"
          >
            Jehovander Delgado
          </a>
          . {t.footer.use}
        </p>
      </footer>
    </main>
  );
}
