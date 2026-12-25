import { getSettings, type SettingsMap } from "./settings";
import { DEFAULT_HOMEPAGE, type HomepageContent } from "./homepage";

export { DEFAULT_HOMEPAGE } from "./homepage";
export type { HomepageContent } from "./homepage";

export function parseHomepage(settings: SettingsMap): HomepageContent {
  const raw = settings.homepage_content;
  if (!raw) return { ...DEFAULT_HOMEPAGE, videoUrl: settings.company_video_url || DEFAULT_HOMEPAGE.videoUrl };
  try {
    const parsed = JSON.parse(raw) as Partial<HomepageContent>;
    return {
      ...DEFAULT_HOMEPAGE,
      ...parsed,
      heroWords: Array.isArray(parsed.heroWords) && parsed.heroWords.length ? parsed.heroWords : DEFAULT_HOMEPAGE.heroWords,
      features: Array.isArray(parsed.features) && parsed.features.length ? parsed.features : DEFAULT_HOMEPAGE.features,
      stats: Array.isArray(parsed.stats) && parsed.stats.length ? parsed.stats : DEFAULT_HOMEPAGE.stats,
      whyChoose: Array.isArray(parsed.whyChoose) && parsed.whyChoose.length ? parsed.whyChoose : DEFAULT_HOMEPAGE.whyChoose,
      videoUrl: parsed.videoUrl || settings.company_video_url || DEFAULT_HOMEPAGE.videoUrl,
    };
  } catch {
    return { ...DEFAULT_HOMEPAGE, videoUrl: settings.company_video_url || DEFAULT_HOMEPAGE.videoUrl };
  }
}

export type PublicSiteConfig = {
  companyName: string;
  companyTitle: string;
  homeUrl: string;
  timezone: string;
  location: string;
  currency: string;
  logo: string;
  favicon: string;
  description: string;
  videoUrl: string;
  email: string;
  phone: string;
  address: string;
  registration: string;
  socials: { key: string; label: string; href: string }[];
  maintenance: { mode: boolean; message: string; eta: string };
  cookies: {
    enabled: boolean;
    title: string;
    message: string;
    acceptLabel: string;
    declineLabel: string;
    policyUrl: string;
  };
  preloaderEnabled: boolean;
  languagesEnabled: boolean;
  disabledLanguages: string[];
};

const SOCIAL_KEYS: { key: string; label: string }[] = [
  { key: "social_facebook", label: "Facebook" },
  { key: "social_twitter", label: "X / Twitter" },
  { key: "social_instagram", label: "Instagram" },
  { key: "social_linkedin", label: "LinkedIn" },
  { key: "social_youtube", label: "YouTube" },
  { key: "social_telegram", label: "Telegram" },
  { key: "social_whatsapp", label: "WhatsApp" },
  { key: "social_discord", label: "Discord" },
];

export function buildPublicConfig(settings: SettingsMap): PublicSiteConfig {
  return {
    companyName: settings.company_name || "VornexChain",
    companyTitle: settings.company_title || "VornexChain - All-in-One Financial Ecosystem",
    homeUrl: settings.company_home_url || "https://vornexchain.pro",
    timezone: settings.company_timezone || "UTC",
    location: settings.company_location || "",
    currency: settings.company_currency || "USD",
    logo: settings.company_logo || "/images/logo.png",
    favicon: settings.company_favicon || "/icon.png",
    description: settings.company_description || "",
    videoUrl: settings.company_video_url || "",
    email: settings.company_email || settings.support_email || "support@vornexchain.pro",
    phone: settings.company_phone || "",
    address: settings.company_address || "",
    registration: settings.company_registration || "",
    socials: SOCIAL_KEYS.map((s) => ({ ...s, href: settings[s.key] || "" })).filter((s) => s.href),
    maintenance: {
      mode: settings.maintenance_mode === "true",
      message: settings.maintenance_message || "We are upgrading the platform and will be back shortly.",
      eta: settings.maintenance_eta || "",
    },
    cookies: {
      enabled: settings.cookies_enabled !== "false",
      title: settings.cookie_title || "Cookie Policy",
      message: settings.cookie_message || "",
      acceptLabel: settings.cookie_accept_label || "Accept All",
      declineLabel: settings.cookie_decline_label || "Decline",
      policyUrl: settings.cookie_policy_url || "/privacy-policy",
    },
    preloaderEnabled: settings.preloader_enabled !== "false",
    languagesEnabled: settings.languages_enabled !== "false",
    disabledLanguages: (settings.disabled_languages || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

export async function getPublicConfig(): Promise<PublicSiteConfig> {
  const settings = await getSettings();
  return buildPublicConfig(settings);
}

export async function getNavSectors(): Promise<{ slug: string; name: string }[]> {
  try {
    const { getSectorSettings } = await import("./plans");
    const rows = await getSectorSettings();
    return rows.filter((r) => r.status).map((r) => ({ slug: r.slug, name: r.name }));
  } catch {
    return [];
  }
}
