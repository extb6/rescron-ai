import { getSettings, numSetting } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Admin · Settings" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <div>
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
          }}
        />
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
