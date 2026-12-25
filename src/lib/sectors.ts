import {
  ArrowLeftRight,
  ArrowUpDown,
  BadgeCheck,
  Banknote,
  BarChart3,
  Bitcoin,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  FileCheck2,
  Gamepad2,
  Gem,
  Globe2,
  GraduationCap,
  HandCoins,
  Landmark,
  Layers,
  LineChart,
  Lock,
  Palette,
  Percent,
  PiggyBank,
  Rocket,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type SectorPlanSeed = {
  suffix: string;
  amount_type: "range" | "fixed";
  min_amount: number;
  max_amount: number;
  fixed_amount: number;
  duration: number;
  daily_min: number;
  daily_max: number;
  unlock_level: number;
  payout_frequency: "daily" | "weekly" | "monthly";
  recommended: boolean;
};

export type TradeSector = {
  slug: string;
  name: string;
  short: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  badge: string;
  /** Default loyalty level a user must reach before sector plans can be activated. */
  minLevel: number;
  stats: { label: string; value: string }[];
  highlights: { title: string; body: string; icon: LucideIcon }[];
  steps: { title: string; body: string }[];
  specs: { label: string; value: string }[];
  faqs: { q: string; a: string }[];
  risks: string[];
  plans: SectorPlanSeed[];
};

const tier = (
  suffix: string,
  cfg: Partial<SectorPlanSeed> & { daily_min: number; daily_max: number; unlock_level: number; payout_frequency: SectorPlanSeed["payout_frequency"] },
): SectorPlanSeed => ({
  suffix,
  amount_type: "range",
  min_amount: 100,
  max_amount: 999,
  fixed_amount: 0,
  duration: 30,
  recommended: suffix === "Pro",
  ...cfg,
});

export const TRADE_SECTORS: TradeSector[] = [
  {
    slug: "fixed-income",
    name: "Fixed Income",
    short: "Predictable yield from government and corporate bond strategies, managed in disciplined cycles.",
    tagline: "Income you can plan around.",
    description:
      "Fixed Income allocates your capital to a managed ladder of sovereign and corporate credit. Each plan spreads exposure across short, intermediate and long maturities so rate cycles are smoothed, while earnings are credited on the plan's payout schedule and your capital is returned at cycle end.",
    icon: Landmark,
    accent: "#a3e635",
    badge: "Yield",
    minLevel: 0,
    stats: [
      { label: "Yield engine", value: "Bond ladder" },
      { label: "Credit", value: "Treasury → IG" },
      { label: "Payouts", value: "Daily / Weekly" },
    ],
    highlights: [
      { title: "Transparent yield", body: "Every plan publishes its daily return band, cycle length and payout frequency before you commit.", icon: Percent },
      { title: "Ladder discipline", body: "Capital is split across short, intermediate and long maturities to reduce timing risk.", icon: BarChart3 },
      { title: "Credit spectrum", body: "Move from government-backed exposure to investment-grade credit depending on the plan tier.", icon: Scale },
      { title: "Portfolio ballast", body: "Bond income historically cushions equity drawdowns, making this a steady core sleeve.", icon: ShieldCheck },
    ],
    steps: [
      { title: "Pick a bond plan", body: "Choose Starter, Pro or Elite based on the amount you want to allocate and your loyalty level." },
      { title: "Activate the cycle", body: "Capital is allocated to the managed bond ladder and starts earning on the same day." },
      { title: "Collect scheduled payouts", body: "Earnings are credited automatically at the plan's payout frequency — daily or weekly." },
      { title: "Capital returns at cycle end", body: "When the term completes, your original allocation is returned to your available balance." },
    ],
    specs: [
      { label: "Strategy", value: "Managed sovereign & corporate bond ladder" },
      { label: "Payout frequency", value: "Daily or weekly (per plan)" },
      { label: "Capital return", value: "Full capital at cycle end" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Low to moderate" },
    ],
    faqs: [
      { q: "How are fixed income returns generated?", a: "The strategy blends yield from bond coupons, duration positioning and ladder rebalancing. Returns are simulated and credited on the plan schedule." },
      { q: "Do I receive separate coupon payments?", a: "No. Your earnings are credited as plan payouts at the frequency shown on the plan, and the original allocation returns at the end of the cycle." },
      { q: "What happens if rates rise?", a: "Short-duration rungs are less sensitive to rate moves, which is why the ladder spreads capital across maturities instead of one bond." },
      { q: "Can I withdraw early?", a: "Active allocations are locked until the cycle ends. You can keep the rest of your balance liquid for other sectors." },
    ],
    risks: ["Bond prices can fall when interest rates rise.", "Corporate credit carries default risk.", "Simulated returns are not a guarantee of future income."],
    plans: [
      tier("Starter", { min_amount: 100, max_amount: 999, duration: 30, daily_min: 1.1, daily_max: 2.2, unlock_level: 0, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 1500, duration: 30, daily_min: 1.8, daily_max: 3.2, unlock_level: 1, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 5000, max_amount: 25000, duration: 30, daily_min: 2.6, daily_max: 4.4, unlock_level: 2, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    short: "Fractional exposure to residential and commercial property income without the overhead of ownership.",
    tagline: "Property income, digitised.",
    description:
      "Real Estate pools capital into income-producing residential and commercial assets. Instead of buying a building, you activate a plan that represents a share of rental yield and managed property appreciation. No maintenance, no tenants, no long settlement — earnings are paid on schedule and capital is returned when the cycle closes.",
    icon: Building2,
    accent: "#34d399",
    badge: "Property",
    minLevel: 0,
    stats: [
      { label: "Asset mix", value: "Residential · Commercial" },
      { label: "Income source", value: "Rent + appreciation" },
      { label: "Entry", value: "From $100" },
    ],
    highlights: [
      { title: "Fractional ownership", body: "Participate in property income with a fraction of the capital a direct purchase would require.", icon: Building2 },
      { title: "Rental yield engine", body: "Managed assets are selected for occupancy and lease quality so income is steadier than a single unit.", icon: HandCoins },
      { title: "Diversified by geography", body: "Pools spread across multiple markets and property types to reduce single-building risk.", icon: Globe2 },
      { title: "Hands-off management", body: "Leasing, maintenance and tenant management are handled by the property manager inside the strategy.", icon: CheckCircle2 },
    ],
    steps: [
      { title: "Choose a property plan", body: "Starter plans suit first allocations; Pro and Elite unlock larger pools and higher return bands." },
      { title: "Activate your share", body: "Your capital is pooled into the managed property portfolio for the cycle." },
      { title: "Earn scheduled income", body: "Rental yield is credited at the plan's payout frequency directly to your balance." },
      { title: "Cycle completion", body: "At the end of the term your share is valued and the capital returns to your wallet." },
    ],
    specs: [
      { label: "Strategy", value: "Fractional residential & commercial property pool" },
      { label: "Income", value: "Rental yield + managed appreciation" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Moderate" },
    ],
    faqs: [
      { q: "Do I own a specific property?", a: "No. Your allocation represents a fractional interest in a diversified property pool, which keeps settlement simple and spreads risk." },
      { q: "What drives the returns?", a: "Rental income from occupied units and managed property value changes are combined into the plan's return band." },
      { q: "Can property values fall?", a: "Yes. Real estate can lose value in downturns, and occupancy can decline. Returns are simulated and reflect those risks." },
      { q: "When do I get my capital back?", a: "Your allocation is returned in full when the plan cycle completes." },
    ],
    risks: ["Property values and rents can decline.", "Pools may hold assets across different legal jurisdictions.", "Liquidity is limited during an active cycle."],
    plans: [
      tier("Starter", { min_amount: 100, max_amount: 999, duration: 30, daily_min: 1.2, daily_max: 2.3, unlock_level: 0, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 2000, duration: 30, daily_min: 1.9, daily_max: 3.4, unlock_level: 1, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 5000, max_amount: 30000, duration: 30, daily_min: 2.8, daily_max: 4.6, unlock_level: 2, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "crypto-assets",
    name: "Crypto Assets",
    short: "Managed digital-asset strategies across Bitcoin, Ethereum and major tokens, running 24/7.",
    tagline: "Digital assets that never close.",
    description:
      "Crypto Assets gives you structured exposure to the digital economy through managed plans. Capital is allocated across major tokens and systematic strategies that run around the clock. Each plan has its own return band, cycle length and payout schedule, and you can follow the live market in the trading terminal while your plan works in the background.",
    icon: Bitcoin,
    accent: "#a855f7",
    badge: "Digital",
    minLevel: 0,
    stats: [
      { label: "Market hours", value: "24 / 7" },
      { label: "Core assets", value: "BTC · ETH · SOL" },
      { label: "Strategies", value: "Spot + systematic" },
    ],
    highlights: [
      { title: "Always-on market", body: "Crypto never sleeps, and neither do the managed strategies behind your plan.", icon: Clock },
      { title: "Multi-token diversification", body: "Plans spread exposure across large-cap tokens instead of a single coin.", icon: Layers },
      { title: "Systematic rebalancing", body: "Allocations are adjusted as volatility and momentum shift across the market.", icon: ArrowUpDown },
      { title: "Transparent cycles", body: "Every plan shows its return band, payout frequency and end date in your dashboard.", icon: BadgeCheck },
    ],
    steps: [
      { title: "Select a crypto plan", body: "Choose the allocation size and cycle that fits your strategy." },
      { title: "Fund the plan", body: "Capital is deployed into the managed digital-asset strategy." },
      { title: "Track and earn", body: "Follow live markets in the terminal while earnings credit on schedule." },
      { title: "Cycle settlement", body: "Your capital returns to your available balance when the cycle ends." },
    ],
    specs: [
      { label: "Strategy", value: "Managed multi-token systematic allocation" },
      { label: "Assets", value: "BTC, ETH, SOL, BNB, XRP, LINK" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Moderate to high" },
    ],
    faqs: [
      { q: "Is my crypto held on-chain?", a: "No. Allocations are book-entry exposures inside your account, which keeps settlement instant and avoids wallet custody risk." },
      { q: "Why are crypto returns higher?", a: "Digital assets are more volatile than bonds or cash. Higher return bands compensate for larger price swings." },
      { q: "Can I trade crypto directly?", a: "Yes. The Trade terminal lets you open long or short positions on major pairs alongside your managed plan." },
      { q: "What happens at cycle end?", a: "Earnings are already credited on schedule and the original allocation returns to your available balance." },
    ],
    risks: ["Digital assets are highly volatile.", "Regulatory changes can affect market access.", "Past performance does not guarantee future results."],
    plans: [
      tier("Starter", { min_amount: 100, max_amount: 999, duration: 30, daily_min: 1.4, daily_max: 2.6, unlock_level: 0, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 1500, duration: 30, daily_min: 2.2, daily_max: 3.8, unlock_level: 1, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 5000, max_amount: 25000, duration: 30, daily_min: 3.0, daily_max: 5.2, unlock_level: 2, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "stocks-etfs",
    name: "Stocks & ETFs",
    short: "Managed equity and index-ETF allocations built around quality companies and broad-market diversification.",
    tagline: "Own the market, systematically.",
    description:
      "Stocks & ETFs combines single-name equity conviction with broad index exposure. Managed plans allocate across quality companies and ETFs, rebalancing as market leadership changes. You can also trade individual stocks and ETFs directly in the terminal with up to 5× leverage, while your plan earns on its own schedule.",
    icon: LineChart,
    accent: "#5ba8ff",
    badge: "Equities",
    minLevel: 0,
    stats: [
      { label: "Universe", value: "US & global equities" },
      { label: "Core exposure", value: "S&P 500 · Nasdaq" },
      { label: "Payouts", value: "Daily / Weekly" },
    ],
    highlights: [
      { title: "Quality tilt", body: "Plans favour companies with durable earnings and healthy balance sheets rather than chasing hype.", icon: BadgeCheck },
      { title: "ETF core", body: "Broad index ETFs anchor the portfolio so single-stock risk stays contained.", icon: Layers },
      { title: "Systematic rebalancing", body: "Weights are refreshed as sectors rotate, keeping the allocation aligned with the strategy.", icon: ArrowLeftRight },
      { title: "Direct trading access", body: "Trade any listed stock or ETF yourself in the terminal with fractional sizing.", icon: LineChart },
    ],
    steps: [
      { title: "Pick an equity plan", body: "Choose the tier that matches your allocation size and loyalty level." },
      { title: "Activate allocation", body: "Capital is deployed into the managed stock and ETF portfolio." },
      { title: "Earn on schedule", body: "Plan earnings are credited daily, weekly or monthly depending on the tier." },
      { title: "Capital returned", body: "At the end of the cycle, your allocation returns to your balance." },
    ],
    specs: [
      { label: "Strategy", value: "Quality equity + index ETF managed portfolio" },
      { label: "Universe", value: "NVDA, AAPL, MSFT, SPY, QQQ and more" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Moderate" },
    ],
    faqs: [
      { q: "Do I own the underlying shares?", a: "Plan allocations are managed exposures inside your account. Direct terminal positions are book-entry and settle in cash." },
      { q: "What is an ETF?", a: "An exchange-traded fund bundles many securities into one tradable symbol, giving instant diversification." },
      { q: "Can I lose money in equities?", a: "Yes. Stock and ETF values fluctuate and can decline. Managed plans use diversification but cannot remove market risk." },
      { q: "Can I trade alongside my plan?", a: "Yes. Your plan and direct terminal positions are separate, and both appear in your dashboard." },
    ],
    risks: ["Equity markets can decline sharply.", "Single-stock concentration increases volatility.", "Simulated returns are not guaranteed."],
    plans: [
      tier("Starter", { min_amount: 100, max_amount: 999, duration: 30, daily_min: 1.2, daily_max: 2.4, unlock_level: 0, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 1500, duration: 30, daily_min: 2.0, daily_max: 3.6, unlock_level: 1, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 5000, max_amount: 25000, duration: 30, daily_min: 3.0, daily_max: 5.2, unlock_level: 2, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "cash-savings",
    name: "Cash & Savings",
    short: "Keep capital liquid while earning a competitive managed yield on idle balances.",
    tagline: "Liquidity that works while it waits.",
    description:
      "Cash & Savings is the low-volatility sleeve of the ecosystem. Your capital stays in a short-duration, highly liquid strategy that targets steady yield from money-market style instruments. It is designed for funds you want ready to deploy, with no long lock-ups and predictable payout cycles.",
    icon: PiggyBank,
    accent: "#2dd4a7",
    badge: "Liquidity",
    minLevel: 0,
    stats: [
      { label: "Liquidity", value: "Short duration" },
      { label: "Volatility", value: "Low" },
      { label: "Entry", value: "From $50" },
    ],
    highlights: [
      { title: "Capital stays close", body: "Short-duration instruments keep the strategy liquid and less sensitive to rate changes.", icon: Wallet },
      { title: "Steady yield", body: "A modest, consistent return band designed to beat holding idle cash.", icon: TrendingUp },
      { title: "No long lock-ups", body: "Short cycles mean your capital comes back sooner so you can redeploy.", icon: Clock },
      { title: "Portfolio buffer", body: "Use it as the cash sleeve that stabilises a portfolio of higher-growth plans.", icon: ShieldCheck },
    ],
    steps: [
      { title: "Choose a savings plan", body: "Select the amount you want to keep earning while remaining liquid." },
      { title: "Activate the sleeve", body: "Capital moves into the short-duration managed strategy." },
      { title: "Collect yield", body: "Earnings are credited on the plan's payout schedule." },
      { title: "Redeploy at cycle end", body: "Capital returns to your balance ready for the next opportunity." },
    ],
    specs: [
      { label: "Strategy", value: "Short-duration money-market style sleeve" },
      { label: "Payout frequency", value: "Daily or weekly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Low" },
      { label: "Capital return", value: "Full capital at cycle end" },
    ],
    faqs: [
      { q: "Is Cash & Savings risk-free?", a: "It targets low volatility, but no investment is completely risk-free. Returns are simulated and not guaranteed." },
      { q: "Why choose this over a higher-yield plan?", a: "It suits capital you want to keep stable or deploy soon, while higher-yield sectors carry more risk." },
      { q: "How often are earnings paid?", a: "Depending on the plan, daily or weekly, with capital returned at the end of the cycle." },
      { q: "Can I combine it with other sectors?", a: "Yes. Many users keep a savings sleeve alongside growth plans for balance." },
    ],
    risks: ["Returns are lower than growth-oriented sectors.", "Inflation can erode real returns.", "Simulated yields are not guaranteed."],
    plans: [
      tier("Starter", { min_amount: 50, max_amount: 999, duration: 30, daily_min: 0.8, daily_max: 1.6, unlock_level: 0, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 1000, duration: 30, daily_min: 1.2, daily_max: 2.2, unlock_level: 1, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 5000, max_amount: 50000, duration: 30, daily_min: 1.7, daily_max: 2.9, unlock_level: 2, payout_frequency: "weekly" }),
    ],
  },
  {
    slug: "gaming-esports",
    name: "Gaming & Esports",
    short: "Back the fastest-growing entertainment vertical — studios, platforms, teams and digital items.",
    tagline: "Invest in the play economy.",
    description:
      "Gaming & Esports gives you exposure to an industry powered by players, creators and live audiences. Managed plans allocate across game studios, esports organisations, streaming platforms and digital-item economies. It is a growth-oriented sector with higher return potential and correspondingly higher risk.",
    icon: Gamepad2,
    accent: "#818cf8",
    badge: "Growth",
    minLevel: 1,
    stats: [
      { label: "Vertical", value: "Studios · Esports · Platforms" },
      { label: "Growth profile", value: "High" },
      { label: "Access level", value: "L1+" },
    ],
    highlights: [
      { title: "Studio & publisher exposure", body: "Participate in the companies that create and monetise the world's biggest games.", icon: Gamepad2 },
      { title: "Esports organisations", body: "Team franchises and tournament ecosystems generate revenue from sponsorship and media rights.", icon: Users },
      { title: "Digital item economies", body: "Virtual goods and in-game marketplaces create new revenue streams beyond game sales.", icon: Sparkles },
      { title: "Creator-led growth", body: "Streaming and creator platforms convert audience attention into recurring revenue.", icon: TrendingUp },
    ],
    steps: [
      { title: "Reach loyalty level 1", body: "Gaming & Esports plans unlock at level 1, earned by activating plans or completing missions." },
      { title: "Pick a gaming plan", body: "Choose the tier that matches your risk appetite and allocation size." },
      { title: "Activate and track", body: "Capital is allocated to the managed gaming portfolio and begins earning." },
      { title: "Collect at cycle end", body: "Earnings credit on schedule and your capital returns when the cycle completes." },
    ],
    specs: [
      { label: "Strategy", value: "Managed gaming, esports & digital entertainment portfolio" },
      { label: "Unlock requirement", value: "Loyalty level 1 or above" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "High" },
    ],
    faqs: [
      { q: "Why do gaming plans require level 1?", a: "Higher-growth sectors are unlocked progressively so new users build experience with core plans first." },
      { q: "What drives gaming returns?", a: "Revenue from game titles, esports media rights, digital items and platform subscriptions." },
      { q: "Is esports volatile?", a: "Yes. Team performance, game release cycles and audience trends can move valuations quickly." },
      { q: "How do I unlock level 1?", a: "Activate any feature plan that grants an unlock, or complete the loyalty missions in your Referrals page." },
    ],
    risks: ["Gaming and esports valuations can be highly volatile.", "Hit-driven release cycles create uncertainty.", "Higher return bands come with higher risk."],
    plans: [
      tier("Starter", { min_amount: 250, max_amount: 1499, duration: 30, daily_min: 1.8, daily_max: 3.1, unlock_level: 1, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 2500, duration: 30, daily_min: 2.6, daily_max: 4.4, unlock_level: 2, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 10000, max_amount: 40000, duration: 30, daily_min: 3.4, daily_max: 5.8, unlock_level: 3, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "art-collectibles",
    name: "Arts & Collectibles",
    short: "Fractional ownership of fine art, rare items and collectibles with managed authentication and custody.",
    tagline: "Own the rare, without the vault.",
    description:
      "Arts & Collectibles lets you hold a fractional interest in carefully selected fine art and high-demand collectibles. Each asset is authenticated, graded and held in managed custody. Plans pool capital across multiple pieces to reduce single-item risk and pay returns on the plan schedule.",
    icon: Palette,
    accent: "#f472b6",
    badge: "Alternatives",
    minLevel: 1,
    stats: [
      { label: "Assets", value: "Fine art · Rare items" },
      { label: "Custody", value: "Managed & insured" },
      { label: "Access level", value: "L1+" },
    ],
    highlights: [
      { title: "Fractional access", body: "Participate in high-value pieces with a fraction of the capital a whole work would require.", icon: Palette },
      { title: "Authentication & grading", body: "Every asset is verified before it enters a managed pool.", icon: FileCheck2 },
      { title: "Managed custody", body: "Storage and insurance are handled inside the strategy, so you never hold the physical item.", icon: Lock },
      { title: "Diversified pools", body: "Capital spreads across multiple pieces and categories to reduce single-asset risk.", icon: Layers },
    ],
    steps: [
      { title: "Unlock level 1", body: "Alternative-asset plans become available once you reach loyalty level 1." },
      { title: "Choose a collectibles plan", body: "Select the allocation size and cycle that fits your portfolio." },
      { title: "Activate your share", body: "Capital is pooled into authenticated, insured collectible assets." },
      { title: "Earn and settle", body: "Returns credit on schedule and capital is returned at cycle end." },
    ],
    specs: [
      { label: "Strategy", value: "Managed fractional art & collectibles pool" },
      { label: "Unlock requirement", value: "Loyalty level 1 or above" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "High" },
    ],
    faqs: [
      { q: "Do I get physical ownership?", a: "No. You hold a fractional interest in a managed pool, and the assets remain in insured custody." },
      { q: "How is authenticity guaranteed?", a: "Each asset is authenticated and graded before purchase, and documentation is kept with the custodian." },
      { q: "Are collectibles liquid?", a: "Direct collectibles markets can be illiquid. Plan cycles provide a defined exit at the end of the term." },
      { q: "Why is the return band higher?", a: "Alternative assets carry higher risk, including valuation and liquidity risk, so return potential is higher." },
    ],
    risks: ["Collectible valuations can be subjective and volatile.", "Resale markets can be illiquid.", "Custody and insurance risks are managed but not eliminated."],
    plans: [
      tier("Starter", { min_amount: 250, max_amount: 1499, duration: 30, daily_min: 1.7, daily_max: 3.0, unlock_level: 1, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 2500, duration: 30, daily_min: 2.5, daily_max: 4.2, unlock_level: 2, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 10000, max_amount: 40000, duration: 30, daily_min: 3.3, daily_max: 5.6, unlock_level: 3, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "business-startups",
    name: "Business & Startups",
    short: "Back early-stage ventures and growth-stage companies with high upside potential.",
    tagline: "Own a piece of what comes next.",
    description:
      "Business & Startups pools capital into a diversified portfolio of early-stage and growth-stage companies. Instead of picking a single startup, you participate in a managed basket spanning sectors and stages. It is the highest-risk sector in the ecosystem, designed for investors seeking growth exposure.",
    icon: Rocket,
    accent: "#fb7185",
    badge: "Venture",
    minLevel: 2,
    stats: [
      { label: "Stage", value: "Seed → Growth" },
      { label: "Basket", value: "Diversified ventures" },
      { label: "Access level", value: "L2+" },
    ],
    highlights: [
      { title: "Diversified venture basket", body: "Capital spreads across multiple startups and growth companies to reduce single-company risk.", icon: Rocket },
      { title: "Stage diversification", body: "A mix of early-stage and growth-stage companies balances upside with maturity.", icon: Layers },
      { title: "Managed due diligence", body: "Ventures are screened for team, market and traction before entering the portfolio.", icon: FileCheck2 },
      { title: "Growth upside", body: "Private-market growth can outperform public markets over long horizons.", icon: TrendingUp },
    ],
    steps: [
      { title: "Reach loyalty level 2", body: "Venture plans unlock at level 2, earned through plans, missions and referrals." },
      { title: "Choose a venture plan", body: "Select the allocation size and cycle that matches your growth appetite." },
      { title: "Activate your allocation", body: "Capital joins a diversified basket of screened ventures." },
      { title: "Earn and settle", body: "Returns are credited on schedule and capital returns at cycle end." },
    ],
    specs: [
      { label: "Strategy", value: "Managed early & growth-stage venture basket" },
      { label: "Unlock requirement", value: "Loyalty level 2 or above" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Very high" },
    ],
    faqs: [
      { q: "What is venture investing?", a: "Providing capital to early-stage companies in exchange for potential upside as they grow." },
      { q: "How risky are startups?", a: "Most startups fail. Diversification across many ventures is the primary risk control, but losses are still possible." },
      { q: "Why is level 2 required?", a: "This sector is for more experienced users who have already engaged with core plans and loyalty missions." },
      { q: "Is the investment liquid?", a: "Direct venture stakes are illiquid. Plan cycles define a fixed term and settlement at the end." },
    ],
    risks: ["Early-stage companies have a high failure rate.", "Private valuations can be illiquid and volatile.", "Returns are simulated and not guaranteed."],
    plans: [
      tier("Starter", { min_amount: 500, max_amount: 2499, duration: 30, daily_min: 2.0, daily_max: 3.4, unlock_level: 2, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 5000, duration: 30, daily_min: 2.8, daily_max: 4.6, unlock_level: 3, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 15000, max_amount: 50000, duration: 30, daily_min: 3.6, daily_max: 6.0, unlock_level: 4, payout_frequency: "monthly" }),
    ],
  },
  {
    slug: "commodities",
    name: "Commodities",
    short: "Managed exposure to gold, silver, energy and industrial metals — the physical economy in one plan.",
    tagline: "The real economy, in one allocation.",
    description:
      "Commodities invests across precious metals, energy and industrial metals, the raw inputs of the global economy. Managed plans diversify across contracts and roll exposure as supply, demand and geopolitical conditions change. Commodities can act as an inflation hedge inside a broader portfolio.",
    icon: Gem,
    accent: "#fbbf24",
    badge: "Physical",
    minLevel: 0,
    stats: [
      { label: "Markets", value: "Metals · Energy" },
      { label: "Hedge role", value: "Inflation buffer" },
      { label: "Entry", value: "From $100" },
    ],
    highlights: [
      { title: "Hard-asset hedge", body: "Gold and silver are widely used as stores of value during inflation and geopolitical stress.", icon: ShieldCheck },
      { title: "Energy exposure", body: "Crude oil and natural gas respond to inventories, OPEC decisions and weather.", icon: Zap },
      { title: "Industrial demand", body: "Copper tracks construction, wiring and electrification — a read on global activity.", icon: Building2 },
      { title: "Diversified contracts", body: "Plans spread across metals and energy rather than a single commodity.", icon: Layers },
    ],
    steps: [
      { title: "Pick a commodities plan", body: "Choose the tier that matches your allocation and risk appetite." },
      { title: "Activate the strategy", body: "Capital is allocated across a managed basket of commodity exposures." },
      { title: "Earn on schedule", body: "Plan earnings credit daily, weekly or monthly depending on the tier." },
      { title: "Settle at cycle end", body: "Your capital returns to your available balance when the term completes." },
    ],
    specs: [
      { label: "Strategy", value: "Managed diversified commodity basket" },
      { label: "Markets", value: "Gold, silver, WTI, natural gas, copper" },
      { label: "Payout frequency", value: "Daily, weekly or monthly (per plan)" },
      { label: "Cycle length", value: "30 days standard" },
      { label: "Risk profile", value: "Moderate to high" },
    ],
    faqs: [
      { q: "Do I take delivery of metal or oil?", a: "No. All exposure is cash-settled inside the managed strategy, so there is no storage or delivery." },
      { q: "What moves commodity prices?", a: "Supply, demand, inventories, the US dollar, weather and geopolitics are the main drivers." },
      { q: "Are commodities a good hedge?", a: "Gold and other commodities can help diversify inflation risk, but they can also be volatile." },
      { q: "Can I trade commodities directly?", a: "Yes. Instruments like XAU/USD, WTI/USD and COPPER/USD are available in the trading terminal." },
    ],
    risks: ["Commodity prices are cyclical and volatile.", "Geopolitical events can cause sharp moves.", "Simulated returns are not guaranteed."],
    plans: [
      tier("Starter", { min_amount: 100, max_amount: 999, duration: 30, daily_min: 1.3, daily_max: 2.5, unlock_level: 0, payout_frequency: "daily" }),
      tier("Pro", { amount_type: "fixed", fixed_amount: 1500, duration: 30, daily_min: 2.1, daily_max: 3.7, unlock_level: 1, payout_frequency: "weekly" }),
      tier("Elite", { min_amount: 5000, max_amount: 25000, duration: 30, daily_min: 3.0, daily_max: 5.2, unlock_level: 2, payout_frequency: "monthly" }),
    ],
  },
];

export const SECTOR_BY_SLUG = new Map(TRADE_SECTORS.map((s) => [s.slug, s]));

export function getSector(slug: string): TradeSector | undefined {
  return SECTOR_BY_SLUG.get(slug);
}

export const SECTOR_SLUGS = TRADE_SECTORS.map((s) => s.slug);

/** Loyalty level options shown in admin forms. */
export const LEVEL_OPTIONS = [0, 1, 2, 3, 4, 5];
