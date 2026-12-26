import Link from "next/link";
import {
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Send,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "./Logo";
import { AppDownloadCard } from "./AppDownloadCard";

const ECOSYSTEM = [
  ["Stocks & ETFs", "/sectors/stocks-etfs"],
  ["Crypto Assets", "/sectors/crypto-assets"],
  ["Real Estate", "/sectors/real-estate"],
  ["Fixed Income", "/sectors/fixed-income"],
  ["Commodities", "/sectors/commodities"],
  ["Business & Startups", "/sectors/business-startups"],
  ["Arts & Collectibles", "/sectors/art-collectibles"],
  ["Gaming & Esports", "/sectors/gaming-esports"],
  ["Cash & Savings", "/sectors/cash-savings"],
  ["Trade Portfolio", "/app/portfolio"],
];

const GOVERNANCE = [
  ["About Us", "/about"],
  ["Contact", "/contact"],
  ["License & Regulation", "/license"],
  ["Blog & Insights", "/blog"],
  ["FAQs", "/faqs"],
  ["Privacy Policy", "/privacy-policy"],
  ["Terms of Service", "/terms-and-conditions"],
  ["Risk Disclosure", "/risk-disclosure"],
];

const SOCIAL_ICONS: Record<string, LucideIcon> = {
  social_facebook: Facebook,
  social_twitter: Twitter,
  social_instagram: Instagram,
  social_linkedin: Linkedin,
  social_youtube: Youtube,
  social_telegram: Send,
  social_whatsapp: MessageCircle,
  social_discord: Globe,
};

export function Footer({
  companyName = "VornexChain",
  logo,
  description,
  socials = [],
  email,
}: {
  companyName?: string;
  logo?: string;
  description?: string;
  socials?: { key: string; label: string; href: string }[];
  email?: string;
}) {
  return (
    <>
      <footer className="border-t border-white/[0.06] bg-[#0a0a14]">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Logo size="lg" src={logo} name={companyName} />
            <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-500">
              {description ||
                "One account for multi-asset trading, managed auto trading plans and SpotGride strategies — built for speed, security and transparency."}
            </p>
          </div>
          {(socials.length > 0 || email) && (
            <div className="flex flex-wrap items-center gap-2">
              {socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.key] ?? Globe;
                return (
                  <a
                    key={s.key}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-vx-primary/45 hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-xs text-slate-300 transition hover:border-vx-primary/45 hover:text-white"
                >
                  <Mail className="h-3.5 w-3.5" /> {email}
                </a>
              )}
            </div>
          )}
        </div>

        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <h3 className="text-base font-bold text-white">Ecosystem</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3.5 text-sm text-vx-mutedfg">
              {ECOSYSTEM.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="transition hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Governance</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3.5 text-sm text-vx-mutedfg">
              {GOVERNANCE.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="transition hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-2 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} {companyName}. All rights reserved.</p>
          <p className="max-w-xl leading-relaxed sm:text-right">
            Trading leveraged products involves substantial risk. Past performance does not guarantee future results.
          </p>
        </div>
      </div>
      </footer>
      <AppDownloadCard />
    </>
  );
}
