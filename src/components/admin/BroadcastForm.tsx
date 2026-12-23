"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { sendNotificationAction, type ActionState } from "@/app/actions/admin";

type Recipient = { id: number; name: string; email: string };

export function BroadcastForm({ users, initialUserId }: { users: Recipient[]; initialUserId?: number }) {
  const [audience, setAudience] = useState(initialUserId ? "user" : "all");
  const [state, action, pending] = useActionState<ActionState, FormData>(sendNotificationAction, {});

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label">Audience</span>
          <select name="audience" value={audience} onChange={(e) => setAudience(e.target.value)} className="input">
            <option value="all">All users (broadcast)</option>
            <option value="user">Single user</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Category</span>
          <select name="kind" className="input">
            <option value="announcement">Announcement</option>
            <option value="system">System</option>
            <option value="account">Account</option>
            <option value="wallet">Wallet</option>
            <option value="support">Support</option>
            <option value="security">Security</option>
          </select>
        </label>
      </div>

      {audience === "user" && (
        <label className="block">
          <span className="label">Recipient</span>
          <select name="user_id" defaultValue={initialUserId ? String(initialUserId) : ""} required className="input">
            <option value="">Select a user…</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name} — {u.email}</option>
            ))}
          </select>
        </label>
      )}

      <label className="block">
        <span className="label">Title</span>
        <input name="title" required maxLength={120} placeholder="e.g. Scheduled maintenance tonight" className="input" />
      </label>
      <label className="block">
        <span className="label">Message</span>
        <textarea name="body" required rows={4} maxLength={800} placeholder="Write the full notification shown in the popup..." className="input" />
      </label>
      <label className="block">
        <span className="label">Action link (optional)</span>
        <input name="link" placeholder="/app/trade" className="input font-mono text-xs" />
      </label>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" name="send_email" defaultChecked className="h-4 w-4 accent-brand" />
        Also send the branded announcement email
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5 text-sm">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {pending ? "Sending…" : "Send notification"}
        </button>
        {state.error && <span className="inline-flex items-center gap-1.5 text-xs text-neon-red"><AlertCircle className="h-3.5 w-3.5" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1.5 text-xs text-neon-lime"><CheckCircle2 className="h-3.5 w-3.5" /> {state.success}</span>}
      </div>
    </form>
  );
}
