"use client";

import { Download, Ruler, Hash, Building2, FileText } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { TakeoffResult, ElementType } from "@/lib/types";
import CostEstimation from "./CostEstimation";

const TYPE_COLORS: Record<ElementType, string> = {
  wall: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  door: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  window: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  fixture: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  room: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  stair: "bg-pink-500/15 text-pink-300 border-pink-500/30",
  column: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  other: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

interface Props {
  result: TakeoffResult;
}

export default function ResultsPanel({ result }: Props) {
  const { t } = useLang();
  const totalElements = result.elements.reduce((sum, e) => sum + e.count, 0);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `takeoff-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold mb-1">{t.results.heading}</h2>
          <p className="text-sm text-zinc-500">
            {result.meta.model} · {(result.meta.processingTimeMs / 1000).toFixed(2)}s
          </p>
        </div>
        <button
          onClick={exportJson}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm font-medium transition-colors"
        >
          <Download className="w-4 h-4" />
          {t.buttons.export}
        </button>
      </div>

      {result.summary && (
        <div className="p-5 bg-zinc-900/50 border border-zinc-800 rounded-xl">
          <div className="flex items-center gap-2 text-sm text-zinc-400 mb-2">
            <FileText className="w-4 h-4" />
            {t.results.summary}
          </div>
          <p className="text-zinc-200 leading-relaxed">{result.summary}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Stat
          icon={<Hash className="w-4 h-4" />}
          label={t.results.totalElements}
          value={String(totalElements)}
        />
        <Stat
          icon={<Ruler className="w-4 h-4" />}
          label={t.results.totalArea}
          value={
            result.estimatedAreas.totalAreaM2 != null
              ? `${result.estimatedAreas.totalAreaM2.toFixed(1)} m²`
              : "—"
          }
        />
      </div>

      {result.elements.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-zinc-400 mb-3 uppercase tracking-wider">
            {t.results.quantities}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {result.elements.map((el, i) => (
              <div
                key={i}
                className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <span
                      className={`inline-block text-[11px] uppercase tracking-wider px-2 py-0.5 rounded border ${
                        TYPE_COLORS[el.type] ?? TYPE_COLORS.other
                      }`}
                    >
                      {t.elementTypes[el.type] ?? el.type}
                    </span>
                  </div>
                  <span className="font-mono text-2xl font-semibold text-zinc-100">
                    {el.count}
                  </span>
                </div>
                <p className="text-zinc-300 text-sm">{el.label}</p>
                {el.approximateMeasurements && (
                  <p className="text-zinc-500 text-xs mt-1 font-mono">
                    {el.approximateMeasurements}
                  </p>
                )}
                {el.notes && (
                  <p className="text-zinc-500 text-xs mt-2 italic">{el.notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {result.estimatedAreas.rooms.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-zinc-400 mb-3 uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            {t.results.rooms}
          </h3>
          <div className="space-y-2">
            {result.estimatedAreas.rooms.map((room, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-4 py-3 bg-zinc-900/50 border border-zinc-800 rounded-lg"
              >
                <span className="text-zinc-200">{room.name}</span>
                <span className="font-mono text-sm text-zinc-400">
                  {room.areaM2 != null ? `${room.areaM2.toFixed(1)} m²` : "—"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <CostEstimation result={result} />

      {result.notes && (
        <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-lg text-sm text-amber-200/80">
          <strong className="text-amber-300">{t.results.notes}:</strong> {result.notes}
        </div>
      )}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
      <div className="flex items-center gap-2 text-xs text-zinc-500 uppercase tracking-wider mb-2">
        {icon}
        {label}
      </div>
      <div className="text-2xl font-mono font-semibold text-zinc-100">{value}</div>
    </div>
  );
}
