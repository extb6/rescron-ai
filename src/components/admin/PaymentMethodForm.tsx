"use client";

import { useActionState, useEffect, useState } from "react";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { savePaymentMethodAction, type ActionState } from "@/app/actions/payment-methods";
import type { PaymentCategory, PaymentDirection, PaymentMethod, PaymentProcessing } from "@/lib/payment-method-types";

export function PaymentMethodForm({
  direction,
  editing,
  onCancel,
}: {
  direction: PaymentDirection;
  editing?: PaymentMethod | null;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(savePaymentMethodAction, {});
  const [category, setCategory] = useState<PaymentCategory>(editing?.category ?? "crypto");
  const [processing, setProcessing] = useState<PaymentProcessing>(editing?.processing ?? "manual");
  const [autoApprove, setAutoApprove] = useState(Boolean(editing?.auto_approve));
  const [details, setDetails] = useState(editing?.details ?? "");
  const [qrPreview, setQrPreview] = useState(direction === "deposit" ? editing?.qr ?? "" : "");

  // Automatically regenerate the wallet QR code whenever the address changes.
  useEffect(() => {
    if (direction !== "deposit" || category !== "crypto" || !details.trim()) {
      setQrPreview("");
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        const url = await QRCode.toDataURL(details.trim(), {
          errorCorrectionLevel: "M",
          margin: 1,
          width: 320,
          color: { dark: "#000000", light: "#ffffff" },
        });
        if (!cancelled) setQrPreview(url);
      } catch {
        if (!cancelled) setQrPreview("");
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [direction, category, details]);

  const categories: { value: PaymentCategory; label: string }[] =
    direction === "deposit"
      ? [{ value: "crypto", label: "Crypto" }, { value: "bank", label: "Bank" }]
      : [
          { value: "crypto", label: "Crypto" },
          { value: "bank", label: "Bank withdrawal" },
          { value: "bank_transfer", label: "Bank transfer" },
        ];

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="direction" value={direction} />
      {editing && <input type="hidden" name="id" value={editing.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Method category</span>
          <select
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as PaymentCategory)}
            className="input"
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value} className="bg-ink-900">{c.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Processing</span>
          <select
            name="processing"
            value={processing}
            onChange={(e) => setProcessing(e.target.value as PaymentProcessing)}
            className="input"
          >
            <option value="manual" className="bg-ink-900">Manual</option>
            <option value="automatic" className="bg-ink-900">Automatic</option>
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block sm:col-span-2">
          <span className="label">Display name (shown to users)</span>
          <input
            name="name"
            required
            defaultValue={editing?.name ?? ""}
            placeholder={direction === "deposit" ? "e.g. USDT — TRC20 or Bank Deposit" : "e.g. USDT — TRC20 or Bank Transfer"}
            className="input"
          />
        </label>
        <label className="block">
          <span className="label">Symbol / icon</span>
          <input name="icon" defaultValue={editing?.icon ?? ""} placeholder="₮ / ₿ / 🏦" className="input font-mono" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Currency</span>
          <input name="currency" defaultValue={editing?.currency ?? "USD"} placeholder="USDT / USD" className="input font-mono text-xs" />
        </label>
        <label className="block">
          <span className="label">{category === "crypto" ? "Network" : "Bank / institution"}</span>
          <input name="network" defaultValue={editing?.network ?? ""} placeholder={category === "crypto" ? "Tron / Ethereum / Bitcoin" : "Bank name"} className="input text-xs" />
        </label>
      </div>

      <label className="block">
        <span className="label">
          {direction === "deposit"
            ? category === "crypto" ? "Deposit wallet address" : "Bank account details"
            : category === "crypto" ? "Payout wallet address" : "Bank account / transfer details"}
        </span>
        <textarea
          name="details"
          required
          rows={2}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder={category === "crypto" ? "Paste the wallet address…" : "Account name, number, routing / SWIFT…"}
          className="input font-mono text-xs"
        />
      </label>

      {direction === "deposit" && category === "crypto" && qrPreview && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5 sm:flex-row sm:gap-4">
          <img
            src={qrPreview}
            alt="Wallet QR code preview"
            width={128}
            height={128}
            className="h-32 w-32 shrink-0 rounded-xl bg-white p-2"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white">Wallet QR code</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Generated automatically from the wallet address above. Save changes to publish it on the user deposit page — users can scan it to load this exact address.
            </p>
          </div>
        </div>
      )}

      <label className="block">
        <span className="label">Instructions (shown to users)</span>
        <textarea
          name="instructions"
          rows={2}
          defaultValue={editing?.instructions ?? ""}
          placeholder="Optional guidance displayed on the deposit or withdrawal page."
          className="input text-xs"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="label">Minimum (USD)</span>
          <input name="min_amount" type="number" min="1" step="1" defaultValue={editing?.min_amount ?? (direction === "deposit" ? 10 : 20)} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Maximum (USD)</span>
          <input name="max_amount" type="number" min="1" step="1" defaultValue={editing?.max_amount ?? 100000} className="input font-mono" />
        </label>
        <label className="block">
          <span className="label">Method fee (%)</span>
          <input name="fee_pct" type="number" min="0" max="25" step="0.01" defaultValue={editing?.fee_pct ?? 0} className="input font-mono" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-black/25 px-4 py-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            name="status"
            value="false"
            defaultChecked={editing ? !editing.status : false}
            className="h-4 w-4 accent-[#3b8cff]"
          />
          <span className="text-[11px] text-slate-400">Hide from users</span>
        </label>
        {processing === "automatic" && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-neon-lime">
            <input
              type="checkbox"
              name="auto_approve"
              value="true"
              checked={autoApprove}
              onChange={(e) => setAutoApprove(e.target.checked)}
              className="h-4 w-4 accent-[#3b8cff]"
            />
            Instant processing (skip review queue)
          </label>
        )}
        <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-slate-500">
          Users see only the display name
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-sm">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {pending ? "Saving…" : editing ? "Save changes" : `Create ${direction} method`}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost px-4 py-2.5 text-xs">
            Cancel
          </button>
        )}
        {state.error && (
          <span className="inline-flex items-center gap-1.5 text-xs text-neon-red"><X className="h-3.5 w-3.5" /> {state.error}</span>
        )}
        {state.success && (
          <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime"><Check className="h-3.5 w-3.5" /> {state.success}</span>
        )}
      </div>
    </form>
  );
}
