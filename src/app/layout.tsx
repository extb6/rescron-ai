import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Preloader } from "@/components/site/Preloader";
import { SmartsuppChat } from "@/components/site/SmartsuppChat";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://vornexchain.pro"),
  title: {
    default: "VornexChain - All-in-One Financial Ecosystem",
    template: "%s · VornexChain",
  },
  description:
    "Trade Stocks, Forex, and Crypto Futures with up to 100x leverage on our institutional matching engine.",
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
    title: "VornexChain - All-in-One Financial Ecosystem",
    description:
      "Trade Stocks, Forex, and Crypto Futures with up to 100x leverage on our institutional matching engine.",
    type: "website",
    siteName: "VornexChain",
  },
  twitter: {
    card: "summary_large_image",
    title: "VornexChain - All-in-One Financial Ecosystem",
    description:
      "Trade Stocks, Forex, and Crypto Futures with up to 100x leverage on our institutional matching engine.",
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
        <SmartsuppChat />
      </body>
    </html>
  );
}
