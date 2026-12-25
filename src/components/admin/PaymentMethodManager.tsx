"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deletePaymentMethodAction, togglePaymentMethodAction } from "@/app/actions/payment-methods";
import { CATEGORY_LABELS, type PaymentDirection, type PaymentMethod } from "@/lib/payment-method-types";
import { money } from "@/lib/format";
import { PaymentMethodForm } from "./PaymentMethodForm";

export function PaymentMethodManager({
  direction,
  methods,
}: {
  direction: PaymentDirection;
  methods: PaymentMethod[];
}) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Configured methods</h2>
          <p className="mt-1 text-xs text-slate-500">
            Configure crypto, bank and bank-transfer options. Users see only the display name — never the internal processing type.
          </p>
        </div>
        {!creating && !editing && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="btn-primary px-4 py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add {direction} method
          </button>
        )}
      </div>

      {(creating || editing) && (
        <div className="rounded-2xl border border-brand/25 bg-gradient-to-br from-brand/[0.08] to-ink-900 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              {editing ? `Edit ${editing.name}` : `New ${direction} method`}
            </h3>
            <span className="badge border-brand/25 bg-brand/10 font-mono text-[10px] text-brand-bright">
              Admin only
            </span>
          </div>
          <PaymentMethodForm
            key={editing?.id ?? "new"}
            direction={direction}
            editing={editing}
            onCancel={() => {
              setCreating(false);
              setEditing(null);
            }}
          />
        </div>
      )}

      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-widest text-slate-500">
              <th className="py-2.5 font-medium">Method</th>
              <th className="py-2.5 font-medium">Category</th>
              <th className="py-2.5 font-medium">Processing</th>
              <th className="py-2.5 font-medium">Limits &amp; fee</th>
              <th className="py-2.5 font-medium">Details</th>
              <th className="py-2.5 text-right font-medium">Status</th>
              <th className="py-2.5 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {methods.map((m) => (
              <tr key={m.id} className="border-b border-white/[0.05] last:border-0 transition hover:bg-white/[0.02]">
                <td className="py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 font-mono text-sm text-brand-bright">
                      {m.icon && (m.icon.startsWith("/") || m.icon.startsWith("data:"))
                        ? <img src={m.icon} alt="" className="h-6 w-6 object-contain" />
                        : m.icon || m.currency.slice(0, 1)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-white">{m.name}</p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {m.network || m.currency} · {m.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 text-xs text-slate-300">{CATEGORY_LABELS[m.category]}</td>
                <td className="py-3.5">
                  <span className={`badge ${m.processing === "automatic" ? "border-neon-cyan/30 bg-neon-cyan/10 text-neon-cyan" : "border-white/10 bg-white/5 text-slate-300"}`}>
                    {m.processing}
                  </span>
                  {m.auto_approve && (
                    <span className="mt-1 block font-mono text-[9px] uppercase tracking-wider text-neon-lime">
                      instant
                    </span>
                  )}
                </td>
                <td className="py-3.5 font-mono text-[11px] text-slate-300">
                  {money(m.min_amount, { compact: true })}–{money(m.max_amount, { compact: true })}
                  <span className="block text-slate-500">{m.fee_pct}% fee</span>
                </td>
                <td className="py-3.5">
                  <div className="flex items-center gap-2.5">
                    {m.qr && (
                      <img
                        src={m.qr}
                        alt={`QR code for ${m.name} wallet address`}
                        width={44}
                        height={44}
                        className="h-11 w-11 shrink-0 rounded-lg bg-white p-0.5"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="max-w-[200px] truncate font-mono text-[10px] text-slate-400" title={m.details}>{m.details}</p>
                      {m.instructions && <p className="mt-0.5 max-w-[200px] truncate text-[10px] text-slate-500">{m.instructions}</p>}
                    </div>
                  </div>
                </td>
                <td className="py-3.5 text-right">
                  <form action={togglePaymentMethodAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <button type="submit" className={`badge ${m.status ? "border-neon-lime/30 bg-neon-lime/10 text-neon-lime" : "border-white/10 bg-white/5 text-slate-500"}`}>
                      {m.status ? "Live" : "Hidden"}
                    </button>
                  </form>
                </td>
                <td className="py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCreating(false);
                        setEditing(m);
                      }}
                      title="Edit method"
                      className="rounded-lg border border-white/10 p-1.5 text-slate-400 transition hover:border-brand/40 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <form action={deletePaymentMethodAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <button
                        type="submit"
                        title={m.status ? "Archive method" : "Delete method"}
                        className="rounded-lg border border-white/10 p-1.5 text-slate-400 transition hover:border-neon-red/40 hover:text-neon-red"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
