"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Save, ShieldCheck } from "lucide-react";
import { changePasswordAction, submitKycAction, updateProfileAction, type ActionState } from "@/app/actions/profile";
import { SubmitButton } from "@/components/app/SubmitButton";

function Alert({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <p className="flex items-start gap-2 rounded-lg border border-neon-red/30 bg-neon-red/10 px-3 py-2 text-xs text-neon-red">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p className="flex items-start gap-2 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-2 text-xs text-neon-lime">
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {state.success}
      </p>
    );
  }
  return null;
}

export function ProfileForm({ name, username, email }: { name: string; username: string; email: string }) {
  const [state, action] = useActionState<ActionState, FormData>(updateProfileAction, {});
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="profile-name">Full name</label>
          <input id="profile-name" name="name" defaultValue={name} required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="profile-username">Username</label>
          <input id="profile-username" name="username" defaultValue={username} required className="input" />
        </div>
      </div>
      <div>
        <label className="label">Email</label>
        <input value={email} disabled className="input cursor-not-allowed opacity-60" />
      </div>
      <Alert state={state} />
      <SubmitButton className="btn-primary" pendingText="Saving...">
        <Save className="h-4 w-4" /> Save changes
      </SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<ActionState, FormData>(changePasswordAction, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="current-password">Current password</label>
        <input id="current-password" name="current" type="password" required className="input" autoComplete="current-password" />
      </div>
      <div>
        <label className="label" htmlFor="new-password">New password</label>
        <input id="new-password" name="next" type="password" required minLength={8} className="input" autoComplete="new-password" />
      </div>
      <Alert state={state} />
      <SubmitButton className="btn-primary" pendingText="Updating...">
        <ShieldCheck className="h-4 w-4" /> Update password
      </SubmitButton>
    </form>
  );
}

export function KycForm() {
  const [state, action] = useActionState<ActionState, FormData>(submitKycAction, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="kyc-name">Legal full name</label>
        <input id="kyc-name" name="full_name" required className="input" placeholder="As shown on your ID" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="kyc-country">Country</label>
          <input id="kyc-country" name="country" required className="input" placeholder="United Kingdom" />
        </div>
        <div>
          <label className="label" htmlFor="kyc-doc">Document type</label>
          <select id="kyc-doc" name="document_type" className="input" defaultValue="passport">
            <option value="passport" className="bg-ink-900">Passport</option>
            <option value="id_card" className="bg-ink-900">National ID card</option>
            <option value="drivers_license" className="bg-ink-900">Driver&apos;s license</option>
          </select>
        </div>
      </div>
      <Alert state={state} />
      <SubmitButton className="btn-ghost" pendingText="Submitting...">
        <ShieldCheck className="h-4 w-4" /> Submit for verification
      </SubmitButton>
    </form>
  );
}
