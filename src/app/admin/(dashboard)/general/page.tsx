import { getSettings } from "@/lib/settings";
import { saveGeneralSettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { ImageUpload } from "@/components/admin/ImageUpload";

export const metadata = { title: "Admin · General Settings" };
export const dynamic = "force-dynamic";

const SOCIALS: { key: string; label: string; placeholder: string }[] = [
  { key: "social_facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { key: "social_twitter", label: "X / Twitter", placeholder: "https://x.com/yourhandle" },
  { key: "social_instagram", label: "Instagram", placeholder: "https://instagram.com/yourpage" },
  { key: "social_linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourpage" },
  { key: "social_youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "social_telegram", label: "Telegram", placeholder: "https://t.me/yourchannel" },
  { key: "social_whatsapp", label: "WhatsApp", placeholder: "https://wa.me/15550100" },
  { key: "social_discord", label: "Discord", placeholder: "https://discord.gg/yourinvite" },
];

export default async function AdminGeneralPage() {
  const s = await getSettings();

  return (
    <div className="space-y-6">
      <div className="dash-header relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-6">
        <p className="eyebrow">Company &amp; platform</p>
        <h1 className="mt-1 text-2xl font-bold text-white">General settings</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Company identity, contact details, social links, maintenance mode, cookie banner and preloader — applied across
          the public site and dashboard immediately.
        </p>
      </div>

      <AdminForm action={saveGeneralSettingsAction} className="space-y-6">
        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Company identity</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Company name</span>
              <input name="company_name" required defaultValue={s.company_name || "VornexChain"} className="input" />
            </label>
            <label className="block">
              <span className="label">Company title (browser tab)</span>
              <input name="company_title" defaultValue={s.company_title || ""} className="input" placeholder="VornexChain - All-in-One Financial Ecosystem" />
            </label>
            <label className="block">
              <span className="label">Home URL</span>
              <input name="company_home_url" defaultValue={s.company_home_url || "https://vornexchain.pro"} className="input" placeholder="https://example.com" />
            </label>
            <label className="block">
              <span className="label">Timezone</span>
              <input name="company_timezone" defaultValue={s.company_timezone || "UTC"} className="input" placeholder="UTC" />
            </label>
            <label className="block">
              <span className="label">Location</span>
              <input name="company_location" defaultValue={s.company_location || ""} className="input" placeholder="London, United Kingdom" />
            </label>
            <label className="block">
              <span className="label">Currency</span>
              <input name="company_currency" defaultValue={s.company_currency || "USD"} className="input" placeholder="USD" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="label">Company description</span>
            <textarea name="company_description" rows={3} defaultValue={s.company_description || ""} className="input min-h-[90px] py-3 leading-relaxed" placeholder="Short description used in search engines and the footer." />
          </label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <ImageUpload name="company_logo" value={s.company_logo || "/images/logo.png"} fallback="/images/logo.png" label="Company logo" />
            <ImageUpload name="company_favicon" value={s.company_favicon || "/icon.png"} fallback="/icon.png" label="Favicon" />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Company video URL</span>
              <input name="company_video_url" defaultValue={s.company_video_url || ""} className="input" placeholder="https://www.youtube.com/watch?v=..." />
            </label>
            <label className="block">
              <span className="label">Registration / licence number</span>
              <input name="company_registration" defaultValue={s.company_registration || ""} className="input" placeholder="Reg. 12345678" />
            </label>
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Contact details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Support email</span>
              <input name="company_email" type="email" defaultValue={s.company_email || s.support_email || ""} className="input" placeholder="support@example.com" />
            </label>
            <label className="block">
              <span className="label">Phone</span>
              <input name="company_phone" defaultValue={s.company_phone || ""} className="input" placeholder="+1 555 0100" />
            </label>
          </div>
          <label className="mt-4 block">
            <span className="label">Address</span>
            <input name="company_address" defaultValue={s.company_address || ""} className="input" placeholder="1 Financial Street, London" />
          </label>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Social links</h2>
          <p className="mt-1 text-xs text-slate-500">Leave blank to hide an icon from the footer.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {SOCIALS.map((soc) => (
              <label key={soc.key} className="block">
                <span className="label">{soc.label}</span>
                <input name={soc.key} defaultValue={s[soc.key] || ""} className="input" placeholder={soc.placeholder} />
              </label>
            ))}
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Maintenance page</h2>
          <p className="mt-1 text-xs text-slate-500">When enabled, visitors see a full-screen maintenance page. Admin routes remain accessible.</p>
          <div className="mt-4 space-y-4">
            <CheckRow name="maintenance_mode" label="Enable maintenance mode" hint="Blocks the public site and user dashboard until switched off." checked={s.maintenance_mode === "true"} />
            <label className="block">
              <span className="label">Maintenance message</span>
              <textarea name="maintenance_message" rows={3} defaultValue={s.maintenance_message || ""} className="input min-h-[90px] py-3 leading-relaxed" placeholder="We are upgrading the platform and will be back shortly." />
            </label>
            <label className="block sm:max-w-xs">
              <span className="label">Expected return (optional)</span>
              <input name="maintenance_eta" defaultValue={s.maintenance_eta || ""} className="input" placeholder="Today, 18:00 UTC" />
            </label>
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Cookie consent banner</h2>
          <div className="mt-4 space-y-4">
            <CheckRow name="cookies_enabled" label="Show cookie consent banner" hint="Visitors can accept or decline cookies on their first visit." checked={s.cookies_enabled !== "false"} />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="label">Banner title</span>
                <input name="cookie_title" defaultValue={s.cookie_title || "Cookie Policy"} className="input" />
              </label>
              <label className="block">
                <span className="label">Policy URL</span>
                <input name="cookie_policy_url" defaultValue={s.cookie_policy_url || "/privacy-policy"} className="input" />
              </label>
              <label className="block">
                <span className="label">Accept button label</span>
                <input name="cookie_accept_label" defaultValue={s.cookie_accept_label || "Accept All"} className="input" />
              </label>
              <label className="block">
                <span className="label">Decline button label</span>
                <input name="cookie_decline_label" defaultValue={s.cookie_decline_label || "Decline"} className="input" />
              </label>
            </div>
            <label className="block">
              <span className="label">Banner message</span>
              <textarea name="cookie_message" rows={3} defaultValue={s.cookie_message || ""} className="input min-h-[90px] py-3 leading-relaxed" placeholder="We use cookies to enhance your browsing experience…" />
            </label>
          </div>
        </section>

        <section className="neon-card max-w-4xl p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-bright">Preloader</h2>
          <div className="mt-4">
            <CheckRow name="preloader_enabled" label="Show favicon preloader on page load" hint="A small favicon-only splash screen that fades out once the page is ready." checked={s.preloader_enabled !== "false"} />
          </div>
        </section>
      </AdminForm>
    </div>
  );
}
