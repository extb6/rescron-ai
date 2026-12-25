export type HomepageContent = {
  heroKicker: string;
  heroHeading: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryCta: string;
  heroWords: { word: string; caption: string }[];
  features: { title: string; body: string }[];
  stats: { value: string; label: string }[];
  intro: string;
  videoUrl: string;
  videoTitle: string;
  plansEyebrow: string;
  plansTitle: string;
  plansSubtitle: string;
  plansFootnote: string;
  botsTitle: string;
  botsSubtitle: string;
  whyTitle: string;
  whySubtitle: string;
  whyChoose: { title: string; body: string }[];
  ctaTitle: string;
  ctaBody: string;
  ctaButton: string;
};

export const DEFAULT_HOMEPAGE: HomepageContent = {
  heroKicker: "VornexChain · All-in-One Financial Ecosystem",
  heroHeading: "Master",
  heroSubtitle:
    "Experience lightning-fast execution, real-time market analysis, and advanced trading tools. VornexChain brings professional-grade trading to everyone.",
  primaryCta: "Start Trading Now",
  secondaryCta: "Launch Terminal",
  heroWords: [
    { word: "Global", caption: "150+ countries · one account" },
    { word: "Pro", caption: "Institutional-grade execution" },
    { word: "Profit", caption: "AI-managed daily returns" },
    { word: "Markets", caption: "Multi-asset trading terminal" },
  ],
  features: [
    { title: "Instant Execution", body: "Sub-millisecond trade execution" },
    { title: "Smart Analytics", body: "AI-powered market insights" },
    { title: "Zero Spread", body: "0% commission always" },
  ],
  stats: [
    { value: "$50B+", label: "Daily Volume" },
    { value: "150+", label: "Countries" },
    { value: "24/7", label: "Support" },
  ],
  intro:
    "Direct access to high-liquidity markets. Trade Stocks, Forex, and Crypto Futures with up to 100x leverage on our institutional matching engine.",
  videoUrl: "https://www.youtube.com/watch?v=pp6S1eZaO6A",
  videoTitle: "Welcome to VornexChain",
  plansEyebrow: "Auto trading plans",
  plansTitle: "Explore and choose from Our auto trading plans",
  plansSubtitle:
    "Recommended allocations across every trade sector, powered by the VornexChain managed strategy engine.",
  plansFootnote: "All plans include scheduled payouts, capital returned at cycle end and 24/7 live support.",
  botsTitle: "SpotGride Bots",
  botsSubtitle: "Managed SpotGride strategies that run automatically and credit earnings on schedule.",
  whyTitle: "Why Choose VornexChain?",
  whySubtitle: "Built for professional traders, designed for everyone. Experience the future of decentralised finance.",
  whyChoose: [
    { title: "Lightning Fast", body: "Execute trades in milliseconds with our advanced matching engine." },
    { title: "Bank-Grade Security", body: "Your assets are protected with military-grade encryption and cold storage." },
    { title: "Advanced Analytics", body: "Real-time market data and AI-powered insights to inform your decisions." },
    { title: "Global Access", body: "Trade from anywhere with support for 150+ countries worldwide." },
    { title: "Self-Custody", body: "Maintain full control of your assets with non-custodial wallet integration." },
    { title: "Multi-Asset", body: "Trade crypto, forex, stocks, and commodities all in one place." },
  ],
  ctaTitle: "Ready to start earning?",
  ctaBody: "Open an account in minutes, fund your balance and activate your first auto trading plan.",
  ctaButton: "Open free account",
};
