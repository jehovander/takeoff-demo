"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface Props {
  onFileSelected: (file: File, dataUrl: string) => void;
  disabled?: boolean;
}

export default function FileUpload({ onFileSelected, disabled }: Props) {
  const { t } = useLang();
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        alert(t.upload.invalidType);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setPreview(dataUrl);
        setFileName(file.name);
        onFileSelected(file, dataUrl);
      };
      reader.readAsDataURL(file);
    },
    [onFileSelected, t.upload.invalidType]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragActive(false);
      if (disabled) return;
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile, disabled]
  );

  const clear = useCallback(() => {
    setPreview(null);
    setFileName(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  if (preview) {
    return (
      <div className="relative border border-zinc-700 rounded-xl overflow-hidden bg-zinc-900">
        <button
          type="button"
          onClick={clear}
          disabled={disabled}
          className="absolute top-3 right-3 z-10 p-2 bg-zinc-800/90 hover:bg-zinc-700 rounded-lg disabled:opacity-50"
          aria-label="Clear"
        >
          <X className="w-4 h-4" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt={t.upload.fileLabel} className="w-full max-h-[480px] object-contain" />
        {fileName && (
          <div className="px-4 py-2 text-xs text-zinc-400 bg-zinc-950/60 border-t border-zinc-800 flex items-center gap-2">
            <ImageIcon className="w-3.5 h-3.5" />
            {fileName}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={onDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
        dragActive
          ? "border-violet-500 bg-violet-500/10"
          : "border-zinc-700 hover:border-zinc-600 bg-zinc-900/50"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
        disabled={disabled}
      />
      <Upload className="w-10 h-10 mx-auto mb-4 text-zinc-500" />
      <p className="text-zinc-300 font-medium mb-1">{t.upload.primary}</p>
      <p className="text-zinc-500 text-sm">{t.upload.hint}</p>
    </div>
  );
}
