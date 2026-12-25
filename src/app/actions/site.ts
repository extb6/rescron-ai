"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { setSetting, getSettings } from "@/lib/settings";
import { sql } from "@/lib/db";
import { KYC_FEATURES } from "@/lib/kyc";
import { LANGUAGES } from "@/lib/languages";

export type ActionState = { error?: string; success?: string };

const GENERAL_TEXT_KEYS = [
  "company_name",
  "company_title",
  "company_home_url",
  "company_timezone",
  "company_location",
  "company_currency",
  "company_description",
  "company_video_url",
  "company_email",
  "company_phone",
  "company_address",
  "company_registration",
  "social_facebook",
  "social_twitter",
  "social_instagram",
  "social_linkedin",
  "social_youtube",
  "social_telegram",
  "social_whatsapp",
  "social_discord",
  "maintenance_message",
  "maintenance_eta",
  "cookie_title",
  "cookie_message",
  "cookie_accept_label",
  "cookie_decline_label",
  "cookie_policy_url",
];

export async function saveGeneralSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = String(formData.get("company_name") || "").trim();
  if (!name) return { error: "Company name is required." };
  const homeUrl = String(formData.get("company_home_url") || "").trim();
  if (homeUrl && !/^https?:\/\//.test(homeUrl)) return { error: "Home URL must start with http:// or https://." };

  for (const key of GENERAL_TEXT_KEYS) {
    const value = String(formData.get(key) ?? "").trim().slice(0, 1200);
    await setSetting(key, value);
  }
  const logo = String(formData.get("company_logo") || "").trim();
  const favicon = String(formData.get("company_favicon") || "").trim();
  if (logo) await setSetting("company_logo", logo.slice(0, 3_000_000));
  if (favicon) await setSetting("company_favicon", favicon.slice(0, 3_000_000));

  await setSetting("maintenance_mode", formData.get("maintenance_mode") === "on" ? "true" : "false");
  await setSetting("cookies_enabled", formData.get("cookies_enabled") === "on" ? "true" : "false");
  await setSetting("preloader_enabled", formData.get("preloader_enabled") === "on" ? "true" : "false");

  revalidatePath("/", "layout");
  revalidatePath("/admin/general");
  return { success: "General settings saved." };
}

function parseRows<T extends Record<string, string>>(formData: FormData, prefix: string, fields: string[]): T[] {
  const rows: T[] = [];
  for (let i = 0; i < 12; i += 1) {
    const row: Record<string, string> = {};
    let hasValue = false;
    for (const f of fields) {
      const v = String(formData.get(`${prefix}_${f}_${i}`) ?? "").trim();
      row[f] = v;
      if (v) hasValue = true;
    }
    if (hasValue) rows.push(row as T);
  }
  return rows;
}

export async function saveHomepageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const heroHeading = String(formData.get("heroHeading") || "").trim();
  if (!heroHeading) return { error: "Hero heading is required." };
  const content = {
    heroKicker: String(formData.get("heroKicker") || "").trim(),
    heroHeading,
    heroSubtitle: String(formData.get("heroSubtitle") || "").trim(),
    primaryCta: String(formData.get("primaryCta") || "").trim(),
    secondaryCta: String(formData.get("secondaryCta") || "").trim(),
    intro: String(formData.get("intro") || "").trim(),
    videoUrl: String(formData.get("videoUrl") || "").trim(),
    videoTitle: String(formData.get("videoTitle") || "").trim(),
    plansEyebrow: String(formData.get("plansEyebrow") || "").trim(),
    plansTitle: String(formData.get("plansTitle") || "").trim(),
    plansSubtitle: String(formData.get("plansSubtitle") || "").trim(),
    plansFootnote: String(formData.get("plansFootnote") || "").trim(),
    botsTitle: String(formData.get("botsTitle") || "").trim(),
    botsSubtitle: String(formData.get("botsSubtitle") || "").trim(),
    whyTitle: String(formData.get("whyTitle") || "").trim(),
    whySubtitle: String(formData.get("whySubtitle") || "").trim(),
    ctaTitle: String(formData.get("ctaTitle") || "").trim(),
    ctaBody: String(formData.get("ctaBody") || "").trim(),
    ctaButton: String(formData.get("ctaButton") || "").trim(),
    heroWords: parseRows<{ word: string; caption: string }>(formData, "hero", ["word", "caption"]),
    features: parseRows<{ title: string; body: string }>(formData, "feature", ["title", "body"]),
    stats: parseRows<{ value: string; label: string }>(formData, "stat", ["value", "label"]),
    whyChoose: parseRows<{ title: string; body: string }>(formData, "why", ["title", "body"]),
  };
  if (content.videoUrl && !/^https?:\/\//.test(content.videoUrl)) {
    return { error: "Video link must start with http:// or https://." };
  }
  await setSetting("homepage_content", JSON.stringify(content));
  if (content.videoUrl) await setSetting("company_video_url", content.videoUrl);
  revalidatePath("/");
  revalidatePath("/admin/homepage");
  return { success: "Homepage content saved." };
}

export async function saveLanguagesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const enabled = formData.get("languages_enabled") === "on";
  const disabled: string[] = [];
  for (const lang of LANGUAGES) {
    if (lang.code === "en") continue;
    if (formData.get(`lang_${lang.code}`) !== "on") disabled.push(lang.code);
  }
  await setSetting("languages_enabled", enabled ? "true" : "false");
  await setSetting("disabled_languages", disabled.join(","));
  revalidatePath("/", "layout");
  revalidatePath("/admin/languages");
  return { success: enabled ? `Languages saved — ${LANGUAGES.length - disabled.length} active.` : "Language switcher disabled." };
}

export async function saveKycSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  await setSetting("kyc_gate_enabled", formData.get("kyc_gate_enabled") === "on" ? "true" : "false");
  for (const item of KYC_FEATURES) {
    await setSetting(item.key, formData.get(item.key) === "on" ? "true" : "false");
  }
  await setSetting("kyc_instructions", String(formData.get("kyc_instructions") || "").trim().slice(0, 1000));
  revalidatePath("/admin/kyc");
  revalidatePath("/app/settings");
  return { success: "KYC settings saved." };
}

export async function saveRecoverySettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const feeType = String(formData.get("recovery_fee_type") || "fixed") === "percentage" ? "percentage" : "fixed";
  const feeAmount = Number(formData.get("recovery_fee_amount") || 0);
  const feePct = Number(formData.get("recovery_fee_pct") || 0);
  const internalDays = Math.floor(Number(formData.get("recovery_internal_days") || 3));
  const externalDays = Math.floor(Number(formData.get("recovery_external_days") || 5));
  if (![feeAmount, feePct, internalDays, externalDays].every(Number.isFinite)) return { error: "Enter valid numbers." };
  if (feeAmount < 0 || feePct < 0 || feePct > 100) return { error: "Fee values are out of range." };
  if (internalDays < 1 || externalDays < 1) return { error: "Working days must be at least 1." };
  await setSetting("recovery_enabled", formData.get("recovery_enabled") === "on" ? "true" : "false");
  await setSetting("recovery_fee_type", feeType);
  await setSetting("recovery_fee_amount", String(feeAmount));
  await setSetting("recovery_fee_pct", String(feePct));
  await setSetting("recovery_wallet", String(formData.get("recovery_wallet") || "").trim().slice(0, 200));
  await setSetting("recovery_wallet_network", String(formData.get("recovery_wallet_network") || "").trim().slice(0, 80));
  await setSetting("recovery_intro", String(formData.get("recovery_intro") || "").trim().slice(0, 1200));
  await setSetting("recovery_terms", String(formData.get("recovery_terms") || "").trim().slice(0, 4000));
  await setSetting("recovery_internal_days", String(internalDays));
  await setSetting("recovery_external_days", String(externalDays));
  revalidatePath("/admin/recovery");
  revalidatePath("/app/recovery");
  return { success: "Fund recovery settings saved." };
}

export async function saveAmbassadorSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const fee = Number(formData.get("ambassador_fee") || 0);
  const commission = Number(formData.get("ambassador_commission_pct") || 0);
  const minLevel = Math.max(0, Math.floor(Number(formData.get("ambassador_min_level") || 0)));
  if (![fee, commission, minLevel].every(Number.isFinite) || fee < 0 || commission < 0 || commission > 100) {
    return { error: "Enter valid fee, commission and minimum level values." };
  }
  const privileges = parseRows<{ title: string; description: string }>(formData, "priv", ["title", "description"]);
  await setSetting("ambassador_enabled", formData.get("ambassador_enabled") === "on" ? "true" : "false");
  await setSetting("ambassador_fee", String(fee));
  await setSetting("ambassador_wallet", String(formData.get("ambassador_wallet") || "").trim().slice(0, 200));
  await setSetting("ambassador_network", String(formData.get("ambassador_network") || "").trim().slice(0, 80));
  await setSetting("ambassador_terms", String(formData.get("ambassador_terms") || "").trim().slice(0, 4000));
  await setSetting("ambassador_requirements", String(formData.get("ambassador_requirements") || "").trim().slice(0, 2000));
  await setSetting("ambassador_commission_pct", String(commission));
  await setSetting("ambassador_min_level", String(minLevel));
  if (privileges.length) await setSetting("ambassador_privileges", JSON.stringify(privileges));
  revalidatePath("/admin/ambassador");
  revalidatePath("/app/ambassador");
  return { success: "Ambassador settings saved." };
}

export async function savePortfolioSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const feePct = Number(formData.get("portfolio_fee_pct") || 0);
  const minStake = Number(formData.get("portfolio_min_stake") || 0);
  const maxStake = Number(formData.get("portfolio_max_stake") || 0);
  if (![feePct, minStake, maxStake].every(Number.isFinite) || feePct < 0 || feePct > 50 || minStake < 1 || maxStake < minStake) {
    return { error: "Enter a valid fee (0–50%) and stake range." };
  }
  const durations = String(formData.get("portfolio_durations") || "")
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isFinite(v) && v > 0);
  if (!durations.length) return { error: "Add at least one duration in minutes." };

  await setSetting("portfolio_fee_pct", String(feePct));
  await setSetting("portfolio_min_stake", String(minStake));
  await setSetting("portfolio_max_stake", String(maxStake));
  await setSetting("portfolio_durations", durations.join(","));

  for (const type of ["forex", "margin", "futures"]) {
    await setSetting(`portfolio_${type}_enabled`, formData.get(`portfolio_${type}_enabled`) === "on" ? "true" : "false");
    const min = Number(formData.get(`portfolio_${type}_min`) || 0);
    const lev = Number(formData.get(`portfolio_${type}_leverage`) || 0);
    if (![min, lev].every(Number.isFinite) || min < 0 || lev < 1) return { error: `Enter valid ${type} activation and leverage values.` };
    await setSetting(`portfolio_${type}_min`, String(min));
    await setSetting(`portfolio_${type}_leverage`, String(Math.floor(lev)));
  }
  revalidatePath("/admin/trade-portfolio");
  revalidatePath("/app/portfolio");
  return { success: "Trade portfolio settings saved." };
}

export async function saveSectorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const slug = String(formData.get("slug") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const tagline = String(formData.get("tagline") || "").trim().slice(0, 200);
  const description = String(formData.get("description") || "").trim().slice(0, 1200);
  const minLevel = Math.max(0, Math.floor(Number(formData.get("min_level") || 0)));
  const status = formData.get("status") === "on";
  if (!slug || !name) return { error: "Sector slug and name are required." };
  await sql(
    `INSERT INTO sector_settings (slug, name, tagline, description, min_level, status, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,NOW())
     ON CONFLICT (slug) DO UPDATE SET name=$2, tagline=$3, description=$4, min_level=$5, status=$6, updated_at=NOW()`,
    [slug, name, tagline, description, minLevel, status],
  );
  revalidatePath("/admin/sectors");
  revalidatePath("/sectors");
  revalidatePath(`/sectors/${slug}`);
  return { success: `${name} settings saved.` };
}

export async function saveTelegramSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  await setSetting("telegram_enabled", formData.get("telegram_enabled") === "on" ? "true" : "false");
  await setSetting("telegram_bot_token", String(formData.get("telegram_bot_token") || "").trim().slice(0, 300));
  await setSetting("telegram_channel_id", String(formData.get("telegram_channel_id") || "").trim().slice(0, 120));
  revalidatePath("/admin/blog");
  return { success: "Telegram announcement settings saved." };
}

export async function testTelegramAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const s = await getSettings();
  const token = String(formData.get("telegram_bot_token") || s.telegram_bot_token || "").trim();
  const channel = String(formData.get("telegram_channel_id") || s.telegram_channel_id || "").trim();
  if (!token || !channel) return { error: "Enter the bot token and channel ID first." };
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: channel, text: "VornexChain test announcement — your Telegram channel is connected." }),
    });
    if (!res.ok) return { error: `Telegram responded ${res.status}: ${(await res.text()).slice(0, 160)}` };
    return { success: "Test announcement sent to your Telegram channel." };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Could not reach Telegram." };
  }
}
