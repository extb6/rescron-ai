"use client";

import { useActionState, useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, MailCheck, Save, ShieldCheck } from "lucide-react";
import {
  changePasswordAction,
  resendVerificationEmailAction,
  submitKycAction,
  updateProfileAction,
  type ActionState,
} from "@/app/actions/profile";
import { SubmitButton } from "@/components/app/SubmitButton";
import { ImageUpload } from "@/components/admin/ImageUpload";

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

export function ProfileForm({
  name,
  username,
  email,
  phone = "",
  country = "",
  whatsapp = "",
  telegram = "",
  zangi = "",
}: {
  name: string;
  username: string;
  email: string;
  phone?: string;
  country?: string;
  whatsapp?: string;
  telegram?: string;
  zangi?: string;
}) {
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
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="profile-phone">Phone number</label>
          <input id="profile-phone" name="phone" defaultValue={phone} className="input" placeholder="+1 555 0100" />
        </div>
        <div>
          <label className="label" htmlFor="profile-country">Country</label>
          <input id="profile-country" name="country" defaultValue={country} className="input" placeholder="United Kingdom" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="profile-whatsapp">WhatsApp</label>
          <input id="profile-whatsapp" name="whatsapp" defaultValue={whatsapp} className="input" placeholder="+1 555 0100" />
        </div>
        <div>
          <label className="label" htmlFor="profile-telegram">Telegram</label>
          <input id="profile-telegram" name="telegram" defaultValue={telegram} className="input" placeholder="@username" />
        </div>
        <div>
          <label className="label" htmlFor="profile-zangi">Zangi</label>
          <input id="profile-zangi" name="zangi" defaultValue={zangi} className="input" placeholder="Zangi ID or number" />
        </div>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-500">
        Support may use these channels to reach you about account or recovery matters. They are never shown publicly.
      </p>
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

export function KycForm({ defaultCountry = "", defaultPhone = "" }: { defaultCountry?: string; defaultPhone?: string }) {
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
          <input id="kyc-country" name="country" required defaultValue={defaultCountry} className="input" placeholder="United Kingdom" />
        </div>
        <div>
          <label className="label" htmlFor="kyc-phone">Phone number</label>
          <input id="kyc-phone" name="phone" defaultValue={defaultPhone} className="input" placeholder="+1 555 0100" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="kyc-doc">Document type</label>
          <select id="kyc-doc" name="document_type" className="input" defaultValue="passport">
            <option value="passport" className="bg-ink-900">Passport</option>
            <option value="id_card" className="bg-ink-900">National ID card</option>
            <option value="drivers_license" className="bg-ink-900">Driver&apos;s license</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="kyc-doc-number">Document number</label>
          <input id="kyc-doc-number" name="document_number" required minLength={3} className="input" placeholder="AB1234567" />
        </div>
      </div>
      <ImageUpload name="document_url" value="" fallback="" label="Document photo (optional)" />
      <Alert state={state} />
      <SubmitButton className="btn-primary" pendingText="Submitting...">
        <ShieldCheck className="h-4 w-4" /> Submit for verification
      </SubmitButton>
    </form>
  );
}

export function ResendVerificationButton({ verified }: { verified: boolean }) {
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<ActionState>({});

  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-neon-lime/30 bg-neon-lime/10 px-3 py-1.5 text-[11px] font-semibold text-neon-lime">
        <CheckCircle2 className="h-3.5 w-3.5" /> Email verified
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await resendVerificationEmailAction();
            setState(res);
          })
        }
        className="btn-ghost px-3 py-1.5 text-[11px]"
      >
        <MailCheck className="h-3.5 w-3.5" /> {pending ? "Sending…" : "Resend verification email"}
      </button>
      {state.success && <span className="text-[11px] text-neon-lime">{state.success}</span>}
      {state.error && <span className="text-[11px] text-neon-red">{state.error}</span>}
    </div>
  );
}
