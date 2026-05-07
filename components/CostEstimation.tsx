"use client";

import { useMemo, useState } from "react";
import { DollarSign, Calculator, Info } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { TakeoffResult } from "@/lib/types";

const DEFAULT_RATES = {
  door: 400,
  window: 600,
  fixture: 300,
  stair: 1500,
  column: 800,
  perM2: 200,
};

type RateKey = keyof typeof DEFAULT_RATES;

interface Props {
  result: TakeoffResult;
}

export default function CostEstimation({ result }: Props) {
  const { t, lang } = useLang();
  const [rates, setRates] = useState(DEFAULT_RATES);

  const breakdown = useMemo(() => {
    const counts: Record<RateKey, number> = {
      door: 0,
      window: 0,
      fixture: 0,
      stair: 0,
      column: 0,
      perM2: result.estimatedAreas.totalAreaM2 ?? 0,
    };

    for (const el of result.elements) {
      if (el.type === "door") counts.door += el.count;
      else if (el.type === "window") counts.window += el.count;
      else if (el.type === "fixture") counts.fixture += el.count;
      else if (el.type === "stair") counts.stair += el.count;
      else if (el.type === "column") counts.column += el.count;
    }

    const items = (Object.keys(rates) as RateKey[])
      .map((key) => {
        const qty = counts[key];
        const rate = rates[key];
        const subtotal = qty * rate;
        return { key, qty, rate, subtotal };
      })
      .filter((item) => item.qty > 0);

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    return { items, total };
  }, [result, rates]);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat(lang === "es" ? "es-ES" : "en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  const updateRate = (key: RateKey, value: string) => {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 0) {
      setRates((prev) => ({ ...prev, [key]: parsed }));
    }
  };

  if (breakdown.items.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Calculator className="w-4 h-4 text-emerald-400" />
        <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
          {t.cost.heading}
        </h3>
      </div>

      <div className="p-6 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/30 rounded-xl">
        <div className="flex items-center gap-2 text-xs text-emerald-300/80 uppercase tracking-wider mb-2">
          <DollarSign className="w-4 h-4" />
          {t.cost.total}
        </div>
        <div className="text-4xl sm:text-5xl font-mono font-semibold text-emerald-100">
          {formatCurrency(breakdown.total)}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {breakdown.items.map((item) => {
          const label =
            item.key === "perM2"
              ? t.cost.generalFinishing
              : t.elementTypes[item.key];
          const unit = item.key === "perM2" ? "m²" : "×";

          return (
            <div
              key={item.key}
              className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg"
            >
              <div className="flex items-center justify-between gap-3 mb-1">
                <span className="text-zinc-300 text-sm font-medium">{label}</span>
                <span className="font-mono text-sm font-semibold text-zinc-100">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
              <div className="text-xs text-zinc-500 font-mono">
                {item.qty.toFixed(item.key === "perM2" ? 1 : 0)} {unit}{" "}
                {formatCurrency(item.rate)}
                {item.key === "perM2" ? "/m²" : ""}
              </div>
            </div>
          );
        })}
      </div>

      <details className="group">
        <summary className="cursor-pointer flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors py-2">
          <Info className="w-3.5 h-3.5" />
          {t.cost.rates}
        </summary>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 p-4 bg-zinc-900/30 border border-zinc-800 rounded-lg">
          {(Object.keys(DEFAULT_RATES) as RateKey[]).map((key) => (
            <div key={key} className="flex items-center justify-between gap-3">
              <label className="text-xs text-zinc-400 flex-1">
                {t.cost.rateLabel[key]}
              </label>
              <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1">
                <span className="text-zinc-500 text-xs">$</span>
                <input
                  type="number"
                  value={rates[key]}
                  onChange={(e) => updateRate(key, e.target.value)}
                  min="0"
                  step="10"
                  className="w-20 bg-transparent text-zinc-100 text-sm font-mono text-right focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </details>

      <p className="text-xs text-zinc-500 italic leading-relaxed">
        {t.cost.disclaimer}
      </p>
    </div>
  );
}
