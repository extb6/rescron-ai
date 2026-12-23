import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Preloader } from "@/components/site/Preloader";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://vornexchain.pro"),
  title: {
    default: "VornexChain — AI trading across every market",
    template: "%s · VornexChain",
  },
  description:
    "VornexChain pairs autonomous AI portfolios with direct access to stocks, ETFs, bonds, commodities, crypto, forex, futures and margin trading — all in one unified terminal.",
  applicationName: "VornexChain",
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
  openGraph: {
    title: "VornexChain — AI trading across every market",
    description:
      "One account. Ten market features. Autonomous AI portfolios and a full multi-asset trading terminal.",
    type: "website",
    siteName: "VornexChain",
  },
  twitter: {
    card: "summary_large_image",
    title: "VornexChain — AI trading across every market",
    description:
      "One account. Ten market features. Autonomous AI portfolios and a full multi-asset trading terminal.",
  },
};

export const viewport: Viewport = {
  themeColor: "#05080f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen bg-ink-950 font-sans text-slate-100 antialiased">
        <Preloader />
        {children}
      </body>
    </html>
  );
}
