"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { updateAvatarAction } from "@/app/actions/profile";

const SIZE = 256;

/** Reads a file, center-crops it to a square and downsizes it so it can live in the database. */
function toSquareDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image."));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Your browser could not process the image."));
          return;
        }
        ctx.fillStyle = "#0a101b";
        ctx.fillRect(0, 0, SIZE, SIZE);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AvatarUpload({ avatar = "", name = "" }: { avatar?: string; name?: string }) {
  const router = useRouter();
  const [preview, setPreview] = useState(avatar);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  async function save(dataUrl: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await updateAvatarAction(dataUrl);
      if (res.error) {
        setError(res.error);
        return;
      }
      setPreview(dataUrl);
      setNotice(res.success ?? "Profile photo updated.");
      startTransition(() => router.refresh());
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/i.test(file.type)) {
      setError("Upload a PNG, JPG or WEBP photo.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Photo must be under 8 MB.");
      return;
    }
    try {
      const dataUrl = await toSquareDataUrl(file);
      await save(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process that photo.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/25 p-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-violet-300/30 bg-gradient-to-br from-violet-500 to-brand text-2xl font-bold text-white shadow-[0_0_28px_-8px_rgba(139,92,246,0.9)]">
          {preview ? (
            <img src={preview} alt="Profile photo" className="h-full w-full object-cover" />
          ) : (
            (name || "?").slice(0, 1).toUpperCase()
          )}
        </span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label="Change profile photo"
          className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-ink-900 text-slate-200 shadow-lg transition hover:border-brand/50 hover:text-white disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">Profile photo</p>
        <p className="mt-0.5 text-xs text-slate-500">
          Shown in the dashboard header and account menu. Square PNG, JPG or WEBP up to 8 MB.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
            {busy ? "Saving…" : preview ? "Change photo" : "Upload photo"}
          </button>
          {preview && (
            <button
              type="button"
              onClick={() => save("")}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:border-neon-red/30 hover:text-neon-red disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          )}
          {notice && (
            <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime">
              <CheckCircle2 className="h-3.5 w-3.5" /> {notice}
            </span>
          )}
          {error && <span className="text-xs text-neon-red">{error}</span>}
        </div>
      </div>
    </div>
  );
}
