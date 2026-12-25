import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Preloader } from "@/components/site/Preloader";
import { SmartsuppChat } from "@/components/site/SmartsuppChat";
import { ThemeProvider, ThemeScript } from "@/components/site/ThemeProvider";
import { TranslatorProvider } from "@/components/site/TranslatorProvider";
import { MaintenanceGate } from "@/components/site/MaintenanceGate";
import { getPublicConfig } from "@/lib/site-config";
import { getSettings } from "@/lib/settings";
import { LANGUAGES } from "@/lib/languages";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getPublicConfig().catch(() => null);
  const name = config?.companyName || "VornexChain";
  const title = config?.companyTitle || `${name} - All-in-One Financial Ecosystem`;
  const description =
    config?.description ||
    "Trade Stocks, Forex, and Crypto Futures with up to 100x leverage on our institutional matching engine.";
  const favicon = config?.favicon || "/icon.png";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://vornexchain.pro"),
    title: { default: title, template: `%s · ${name}` },
    description,
    applicationName: name,
    icons: { icon: favicon, shortcut: favicon, apple: favicon },
    keywords: [
      "AI trading",
      "multi-asset investing",
      "stocks",
      "ETFs",
      "bonds",
      "commodities",
      "crypto",
      "forex",
      "futures",
      "margin trading",
    ],
    openGraph: { title, description, type: "website", siteName: name },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#05080f",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [config, settings] = await Promise.all([
    getPublicConfig().catch(() => null),
    getSettings().catch(() => ({}) as Record<string, string>),
  ]);
  const disabled = new Set(
    (settings.disabled_languages || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
  const languagesEnabled = settings.languages_enabled !== "false";
  const languages = languagesEnabled
    ? LANGUAGES.filter((l) => l.code === "en" || !disabled.has(l.code)).map((l) => ({
        code: l.code,
        name: l.name,
        native: l.native,
        flag: l.flag,
        rtl: l.rtl,
      }))
    : [];

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-ink-950 font-sans text-slate-100 antialiased">
        <ThemeProvider>
          <TranslatorProvider languages={languages} enabled={languagesEnabled}>
            <Preloader enabled={config?.preloaderEnabled !== false} favicon={config?.favicon || "/icon.png"} />
            {children}
            <MaintenanceGate
              enabled={Boolean(config?.maintenance.mode)}
              message={config?.maintenance.message || ""}
              eta={config?.maintenance.eta || ""}
              companyName={config?.companyName || "VornexChain"}
              logo={config?.logo || "/images/logo.png"}
            />
            <SmartsuppChat />
          </TranslatorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
