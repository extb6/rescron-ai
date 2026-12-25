import { getSettings, numSetting } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { AdminPasswordForm } from "@/components/auth/AdminAuthForms";

export const metadata = { title: "Admin · Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Platform settings</p>
        <h1 className="mt-1 text-2xl font-bold text-white">Fees &amp; limits</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">
          These values are stored in the database and applied immediately to new trades, deposits and withdrawals —
          no redeploy required.
        </p>
      </div>

      <section className="neon-card max-w-3xl p-5 sm:p-6">
        <SettingsForm
          values={{
            trade_fee_pct: String(numSetting(settings, "trade_fee_pct", 0.05)),
            trade_min_margin: String(numSetting(settings, "trade_min_margin", 10)),
            deposit_min: String(numSetting(settings, "deposit_min", 10)),
            deposit_fee_pct: String(numSetting(settings, "deposit_fee_pct", 1)),
            withdraw_min: String(numSetting(settings, "withdraw_min", 20)),
            withdraw_fee_pct: String(numSetting(settings, "withdraw_fee_pct", 1)),
            transfer_fee_pct: String(numSetting(settings, "transfer_fee_pct", 1)),
            transfer_fee_fixed: String(numSetting(settings, "transfer_fee_fixed", 0)),
            transfer_min: String(numSetting(settings, "transfer_min", 10)),
            transfer_max: String(numSetting(settings, "transfer_max", 10000)),
            transfer_daily_limit: String(numSetting(settings, "transfer_daily_limit", 50000)),
            referral_pct: String(numSetting(settings, "referral_pct", 5)),
          }}
        />
      </section>

      <section className="neon-card max-w-3xl p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-white">Admin password</h2>
        <p className="mt-1 text-xs text-slate-500">
          Change your administrator password here, or use the forgot-password flow on the admin sign-in page if you are locked out.
        </p>
        <div className="mt-5">
          <AdminPasswordForm />
        </div>
      </section>

      <section className="neon-card max-w-3xl p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-white">How internal transfers work</h2>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
          <li>Transfers are limited to active trader accounts and can be paused in User-End Controls.</li>
          <li>The fee is calculated as fixed fee + percentage of the amount, and deducted from the sender.</li>
          <li>Minimum, maximum and 24-hour limits are enforced on every transfer.</li>
          <li>Both sender and recipient receive an in-app notification and a branded email.</li>
        </ul>
      </section>

      <section className="neon-card max-w-3xl p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-white">How trading settlement works</h2>
        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
          <li>
            <span className="text-slate-200">Opening a position</span> debits margin plus the trading fee from available
            cash and locks the margin in an isolated position.
          </li>
          <li>
            <span className="text-slate-200">Closing a position</span> returns margin plus or minus P&amp;L to available
            cash and writes a transaction record. If equity falls to zero the position is liquidated.
          </li>
          <li>
            <span className="text-slate-200">Leverage caps</span> are enforced per asset class: bonds up to 3x, stocks and
            ETFs up to 5x, and every other market up to the instrument&apos;s listed maximum.
          </li>
          <li>
            <span className="text-slate-200">Closing a market</span> on the Markets tab blocks new orders for that symbol
            while leaving existing positions open and closable.
          </li>
        </ul>
      </section>
    </div>
  );
}
