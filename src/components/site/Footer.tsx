import Link from "next/link";
import { Logo } from "./Logo";

const ECOSYSTEM = [
  ["Stocks & ETFs", "/trade-sectors#stocks-etfs"],
  ["Crypto Assets", "/trade-sectors#crypto-assets"],
  ["Real Estate", "/trade-sectors#real-estate"],
  ["Fixed Income", "/trade-sectors#fixed-income"],
  ["Commodities", "/trade-sectors#commodities"],
  ["Business & Startups", "/trade-sectors#business-startups"],
  ["Arts & Collectibles", "/trade-sectors#art-collectibles"],
  ["Gaming & Esports", "/trade-sectors#gaming-esports"],
  ["Cash & Savings", "/trade-sectors#cash-savings"],
];

const GOVERNANCE = [
  ["About Us", "/about"],
  ["Contact", "/contact"],
  ["License & Regulation", "/license"],
  ["Privacy Policy", "/privacy-policy"],
  ["Terms of Service", "/terms-and-conditions"],
  ["Risk Disclosure", "/risk-disclosure"],
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#0a0a14]">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-14 sm:px-8">
        <Logo size="lg" />
        <div className="mt-10 grid gap-10 sm:grid-cols-2">
          <div>
            <h3 className="text-base font-bold text-white">Ecosystem</h3>
            <ul className="mt-5 space-y-3.5 text-sm text-vx-mutedfg">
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
            <ul className="mt-5 space-y-3.5 text-sm text-vx-mutedfg">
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
          <p>© {new Date().getFullYear()} VornexChain. All rights reserved.</p>
          <p className="max-w-xl leading-relaxed sm:text-right">
            Trading leveraged products involves substantial risk. Past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </footer>
  );
}
