"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { replyTicketAction, type ActionState } from "@/app/actions/admin";

export function TicketReplyForm({ id, existing }: { id: number; existing?: string | null }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(replyTicketAction, {});
  return (
    <form action={action} className="mt-3 space-y-2.5 border-t border-white/[0.06] pt-3">
      <input type="hidden" name="id" value={id} />
      <textarea name="reply" defaultValue={existing || ""} required rows={3} placeholder="Write your reply to the user..." className="input text-xs" />
      <div className="flex flex-wrap items-center gap-2">
        <select name="status" defaultValue="replied" className="input w-auto py-2 text-xs">
          <option value="replied">Mark replied</option>
          <option value="closed">Reply &amp; close</option>
        </select>
        <button type="submit" disabled={pending} className="btn-primary px-3.5 py-2 text-xs">
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Send reply
        </button>
        {state.error && <span className="inline-flex items-center gap-1 text-[11px] text-neon-red"><AlertCircle className="h-3 w-3" /> {state.error}</span>}
        {state.success && <span className="inline-flex items-center gap-1 text-[11px] text-neon-lime"><CheckCircle2 className="h-3 w-3" /> {state.success}</span>}
      </div>
    </form>
  );
}
