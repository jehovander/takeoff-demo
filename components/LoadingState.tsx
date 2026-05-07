"use client";

import { Loader2 } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function LoadingState() {
  const { t } = useLang();
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <Loader2 className="w-8 h-8 text-violet-400 animate-spin mb-4" />
      <p className="text-zinc-300 font-medium">{t.loading.title}</p>
      <p className="text-zinc-500 text-sm mt-1">{t.loading.subtitle}</p>
    </div>
  );
}
