import { revalidatePath } from "next/cache";
import { sql, withTransaction } from "./db";
import { notifyUser } from "./notify";
import { applyBonusRules, syncReferralLevel } from "./bonuses";
import { money } from "./format";
import { paymentMethodLabel } from "./payment-methods";

/**
 * Finalize a pending deposit: credit the member, write the ledger entry,
 * trigger bonus rules / referral commission and dispatch the approval email.
 * Shared by admin approvals and instant automatic deposit methods.
 */
export async function finalizeDeposit(depositId: number, reviewNote = ""): Promise<void> {
  const result: {
    userId: number;
    amount: number;
    method: string;
    description: string;
    referrerId: number | null;
    firstDeposit: boolean;
    pct: number;
  } | null = await withTransaction(async (client) => {
    const depRes = await client.query<{
      id: number; user_id: number; amount: string; fee: string; status: string; method: string;
    }>(
      "SELECT id, user_id, amount, fee, status, method FROM deposits WHERE id = $1 FOR UPDATE",
      [depositId],
    );
    const dep = depRes.rows[0];
    if (!dep || dep.status !== "pending") return null;

    const net = Math.max(0, Number(dep.amount) - Number(dep.fee || 0));
    const prior = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM deposits WHERE user_id = $1 AND status = 'completed'",
      [dep.user_id],
    );
    const firstDeposit = Number(prior.rows[0].count) === 0;

    await client.query("UPDATE deposits SET status = 'completed' WHERE id = $1", [depositId]);
    await client.query("UPDATE users SET balance = balance + $1 WHERE id = $2", [net.toFixed(2), dep.user_id]);
    const label = await paymentMethodLabel("deposit", dep.method);
    const description = reviewNote || `Deposit confirmed — ${label}`;
    await client.query(
      "INSERT INTO transactions (user_id, type, amount, description) VALUES ($1,'credit',$2,$3)",
      [dep.user_id, net.toFixed(2), description],
    );

    const userRes = await client.query<{ referred_by: number | null }>(
      "SELECT referred_by FROM users WHERE id = $1",
      [dep.user_id],
    );
    const settingsRes = await client.query<{ value: string }>("SELECT value FROM settings WHERE key = 'referral_pct'");
    return {
      userId: dep.user_id,
      amount: net,
      method: dep.method,
      description,
      referrerId: userRes.rows[0]?.referred_by ?? null,
      firstDeposit,
      pct: Number(settingsRes.rows[0]?.value ?? 5),
    };
  });

  if (!result) return;
  const method = await paymentMethodLabel("deposit", result.method);
  await notifyUser(result.userId, {
    kind: "wallet",
    title: "Deposit approved",
    body: `${money(result.amount)} via ${method} has been approved and credited to your balance.`,
    link: "/app/transactions",
    email: {
      event: "deposit_approved",
      headline: `${money(result.amount)} is now in your balance.`,
      details: [
        { label: "Amount", value: money(result.amount) },
        { label: "Method", value: method },
        { label: "Details", value: result.description },
      ],
    },
  });
  await applyBonusRules({
    userId: result.userId,
    featureSlug: "all",
    triggerEvent: result.firstDeposit ? "first_deposit" : "deposit",
    baseAmount: result.amount,
    reference: `DEPOSIT-${depositId}`,
  });

  if (result.referrerId && result.firstDeposit && result.pct > 0) {
    const bonus = Math.round(result.amount * (result.pct / 100) * 100) / 100;
    if (bonus > 0) {
      await sql(
        `INSERT INTO bonus_rewards (user_id, category, feature_slug, title, description, amount, status, reference)
         VALUES ($1,'referral','referrals',$2,$3,$4,'available',$5)`,
        [
          result.referrerId,
          `${result.pct}% referral commission`,
          "From your invited trader's first deposit",
          bonus.toFixed(2),
          `REF-DEP-${depositId}`,
        ],
      );
      await sql("UPDATE users SET bonus_balance = bonus_balance + $1 WHERE id = $2", [
        bonus.toFixed(2),
        result.referrerId,
      ]);
      await notifyUser(result.referrerId, {
        kind: "bonus",
        title: `${money(bonus)} referral bonus earned`,
        body: `You earned ${money(bonus)} (${result.pct}% of your invited trader's first deposit). Transfer it to your available balance anytime.`,
        link: "/app/referrals",
        email: {
          event: "referral_bonus",
          headline: `${money(bonus)} added to your referral rewards.`,
          details: [
            { label: "Commission", value: `${result.pct}%` },
            { label: "Amount", value: money(bonus) },
            { label: "Source", value: "First approved deposit" },
          ],
        },
      });
      await syncReferralLevel(result.referrerId).catch(() => {});
    }
  }
  revalidatePath("/admin");
  revalidatePath("/admin/deposits");
  revalidatePath("/app");
  revalidatePath("/app/deposits");
}
