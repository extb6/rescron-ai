"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

export function ImageUpload({
  name,
  value,
  fallback = "/brand/vornex-mark.png",
  label = "Plan icon / image",
}: {
  name: string;
  value: string;
  fallback?: string;
  label?: string;
}) {
  const [current, setCurrent] = useState(value || fallback);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setCurrent(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={current} />
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3">
        {current ? (
          <img
            src={current}
            alt="Upload preview"
            className="h-12 w-12 shrink-0 rounded-xl border border-white/10 bg-ink-950 object-contain p-1"
          />
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-ink-950 text-slate-500">
            <ImagePlus className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[10px] text-slate-400">
            {!current ? "No file uploaded" : current.startsWith("data:") ? "Custom uploaded image" : current}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="btn-ghost px-2.5 py-1.5 text-[11px]"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {busy ? "Uploading…" : "Upload image"}
            </button>
            {fallback && (
              <button
                type="button"
                onClick={() => setCurrent(fallback)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-400 transition hover:text-white"
              >
                <Trash2 className="h-3 w-3" /> Use default
              </button>
            )}
          </div>
          {error && <p className="mt-1.5 text-[11px] text-neon-red">{error}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </div>
  );
}
