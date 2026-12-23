import Link from "next/link";
import { Logo } from "./Logo";

const MARKET_LINKS = [
  ["Stocks", "/markets?category=Stocks"],
  ["ETFs", "/markets?category=ETFs"],
  ["Bonds", "/markets?category=Bonds"],
  ["Commodities", "/markets?category=Commodities"],
  ["Crypto", "/markets?category=Crypto"],
  ["Forex", "/markets?category=Forex"],
  ["Futures", "/markets?category=Futures"],
];

const FEATURE_LINKS = [
  ["Stocks & ETFs", "/features/stocks-etfs"],
  ["Crypto Assets", "/features/crypto-assets"],
  ["Fixed Income", "/features/fixed-income"],
  ["Futures Trading", "/features/futures-trading"],
  ["Margin Trading", "/features/margin-trading"],
  ["Forex Trading", "/features/forex-trading"],
];

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-ink-950">
      <div className="glow-line absolute inset-x-0 top-0" />
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            VornexChain combines autonomous AI portfolios with a full multi-asset terminal — stocks, ETFs, bonds,
            commodities, crypto, forex, futures and margin trading in one account.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["AI portfolios", "7 asset classes", "One balance"].map((tag) => (
              <span key={tag} className="badge border-white/10 bg-white/[0.03] text-slate-400">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Markets</p>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {MARKET_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-brand-bright">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Features</p>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {FEATURE_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-brand-bright">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">Platform</p>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>
              <Link href="/#portfolios" className="transition hover:text-brand-bright">
                AI Portfolios
              </Link>
            </li>
            <li>
              <Link href="/features" className="transition hover:text-brand-bright">
                All features
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition hover:text-brand-bright">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/register" className="transition hover:text-brand-bright">
                Create account
              </Link>
            </li>
            <li>
              <Link href="/api/health" className="transition hover:text-brand-bright">
                System status
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.06] py-6">
        <div className="container-x flex flex-col gap-3 text-xs text-slate-500">
          <p className="max-w-4xl leading-relaxed">
            <span className="font-semibold text-slate-400">Risk notice:</span> trading and leveraged products involve
            substantial risk and can result in the loss of all capital. Market data in this environment is simulated and
            past performance does not guarantee future results. Nothing here is financial advice.
          </p>
          <div className="flex flex-col items-start justify-between gap-2 pt-1 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} VornexChain. All rights reserved.</p>
            <p className="font-mono text-[11px] text-slate-600">Next.js 15 · Neon Postgres · One-deployment stack</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
