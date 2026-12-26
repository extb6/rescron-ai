import {
  Activity,
  ArrowLeftRight,
  ArrowUpDown,
  BadgeCheck,
  Banknote,
  BarChart3,
  Bitcoin,
  Building2,
  Calculator,
  CandlestickChart,
  CircleDollarSign,
  Clock,
  Coins,
  Gauge,
  Gem,
  Globe2,
  Landmark,
  Layers,
  LineChart,
  Lock,
  Percent,
  PieChart,
  Repeat,
  Scale,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type DemoKind = "trade" | "leverage" | "bond" | "basket" | "forex";

export interface Feature {
  slug: string;
  name: string;
  short: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  group: "Invest" | "Income" | "Trade";
  badge: string;
  stats: { label: string; value: string }[];
  highlights: { title: string; body: string; icon: LucideIcon }[];
  steps: { title: string; body: string }[];
  specs: { label: string; value: string }[];
  faqs: { q: string; a: string }[];
  symbols: string[];
  demo: DemoKind;
  demoConfig?: { symbol?: string; maxLeverage?: number; product?: "margin" | "futures" };
  related: string[];
}

export const FEATURES: Feature[] = [
  {
    slug: "stocks-etfs",
    name: "Stocks & ETFs",
    short: "Own fractional shares of great companies, or spread risk across a whole index in one click.",
    tagline: "Two ways to own equities. One clean ticket.",
    description:
      "Build a portfolio from individual companies or start with a diversified exchange-traded fund. Every position is priced from the same live feed, so your P&L, allocation and buying power always agree.",
    icon: Layers,
    accent: "#5ba8ff",
    group: "Invest",
    badge: "Equities",
    stats: [
      { label: "Instruments", value: "13" },
      { label: "Fractional sizing", value: "From $10" },
      { label: "Max leverage", value: "5×" },
    ],
    highlights: [
      {
        title: "Fractional shares",
        body: "Buy $25 of a $500 stock. Position sizes are calculated to eight decimals, so every dollar can be put to work.",
        icon: PieChart,
      },
      {
        title: "One-ticket diversification",
        body: "ETFs bundle hundreds of holdings into a single symbol — instant sector, factor or regional exposure.",
        icon: Layers,
      },
      {
        title: "Long or short",
        body: "Take a view in either direction. Short positions mirror long positions with the same margin rules.",
        icon: ArrowUpDown,
      },
      {
        title: "Same price everywhere",
        body: "Charts, quotes, fills and portfolio marks read from one deterministic feed — no stale prints.",
        icon: BadgeCheck,
      },
    ],
    steps: [
      { title: "Pick a stock or ETF", body: "Browse by category, search by ticker, or start from the featured market board." },
      { title: "Choose direction and size", body: "Go long or short, enter an amount, and preview margin, fees and buying power before you confirm." },
      { title: "Fill and monitor", body: "Your position opens at the live simulated price and marks to market in real time on your dashboard." },
      { title: "Close and settle", body: "Close any time. Margin and realised P&L settle straight back into your available balance." },
    ],
    specs: [
      { label: "Asset types", value: "Single stocks · ETFs" },
      { label: "Order style", value: "Market orders, long & short" },
      { label: "Max leverage", value: "5× on stocks and ETFs" },
      { label: "Position fee", value: "0.05% of notional per side" },
      { label: "Settlement", value: "Instant to available balance" },
    ],
    faqs: [
      { q: "Do I own the underlying share?", a: "Positions are book-entry exposures held inside your VornexChain account. They track the simulated market price and settle in cash." },
      { q: "What is the difference between a stock and an ETF?", a: "A stock is a single company. An ETF is a basket of securities that trades like one share, which spreads risk across many holdings." },
      { q: "Can I hold both at once?", a: "Yes. Your portfolio can mix individual stocks and ETFs, and the allocation view breaks down exposure by asset class." },
      { q: "How is P&L calculated?", a: "For a long, P&L is (exit − entry) × quantity. For a short, the sign is reversed. Fees are shown separately on the ticket." },
    ],
    symbols: ["SPY", "QQQ", "NVDA", "AAPL", "VTI"],
    demo: "basket",
    related: ["stocks", "etfs"],
  },
  {
    slug: "crypto-assets",
    name: "Crypto Assets",
    short: "Trade Bitcoin, Ethereum, Solana and major tokens 24/7 with spot exposure and up to 10× leverage.",
    tagline: "Digital assets that never close.",
    description:
      "Crypto markets run around the clock, and so does your access to them. Take spot-style long or short positions on the most liquid digital assets with transparent margin, instant fills and no custody friction.",
    icon: Bitcoin,
    accent: "#a855f7",
    group: "Invest",
    badge: "Digital assets",
    stats: [
      { label: "Pairs", value: "8" },
      { label: "Market hours", value: "24 / 7" },
      { label: "Max leverage", value: "10×" },
    ],
    highlights: [
      {
        title: "Always-on market",
        body: "No opening bell, no weekend gap risk. Prices update continuously and your positions mark in real time.",
        icon: Clock,
      },
      {
        title: "Spot-style exposure",
        body: "Long or short major tokens with margin locked per position — no wallet addresses to manage.",
        icon: Wallet,
      },
      {
        title: "Volatility tools",
        body: "Leverage up to 10× lets you size exposure precisely, while the margin preview shows your liquidation level first.",
        icon: Gauge,
      },
      {
        title: "SpotGride Bot option",
        body: "Prefer to delegate? The Vornex SpotGride Bots trade a diversified crypto basket for you on a fixed cycle.",
        icon: Sparkles,
      },
    ],
    steps: [
      { title: "Choose a token", body: "Start with BTC or ETH, or explore higher-beta names like SOL, LINK and AVAX." },
      { title: "Set your exposure", body: "Pick long or short, enter margin and leverage. The ticket shows notional, fee and liquidation price." },
      { title: "Open the position", body: "Margin is locked from your balance and the position starts tracking the live crypto price." },
      { title: "Take profit or cut risk", body: "Close manually at any time; realised P&L returns to your balance instantly." },
    ],
    specs: [
      { label: "Assets", value: "BTC, ETH, SOL, BNB, XRP, LINK, AVAX, DOGE" },
      { label: "Trading hours", value: "24/7, including weekends" },
      { label: "Max leverage", value: "10× (5× on DOGE)" },
      { label: "Position fee", value: "0.05% of notional per side" },
      { label: "Liquidation", value: "When loss reaches 100% of margin" },
    ],
    faqs: [
      { q: "Is my crypto held on-chain?", a: "No. Positions are synthetic exposures priced from the VornexChain market simulator, which keeps settlement instant and avoids wallet risk." },
      { q: "What happens if price moves against me?", a: "Losses reduce your margin. If the position loses 100% of its margin it is liquidated automatically and closed." },
      { q: "Can I use leverage?", a: "Yes — up to 10× on major pairs. Higher leverage lowers the margin required but brings liquidation closer." },
      { q: "Are funding fees charged?", a: "This build uses a simple per-trade fee shown on the ticket instead of periodic funding, so costs are predictable." },
    ],
    symbols: ["BTC/USD", "ETH/USD", "SOL/USD", "BNB/USD", "LINK/USD"],
    demo: "trade",
    demoConfig: { symbol: "BTC/USD", maxLeverage: 10 },
    related: ["margin-trading", "futures-trading"],
  },
  {
    slug: "fixed-income",
    name: "Fixed Income",
    short: "Earn predictable income from government and corporate bonds, with a ladder that smooths rate cycles.",
    tagline: "Income you can plan around.",
    description:
      "Fixed income gives your portfolio a yield engine. Access Treasury and corporate bond funds with published yields, duration and credit quality, and see how each rung of a ladder contributes to your annual income.",
    icon: Landmark,
    accent: "#a3e635",
    group: "Income",
    badge: "Yield",
    stats: [
      { label: "Bond funds", value: "5" },
      { label: "Yield range", value: "4.2–7.4%" },
      { label: "Duration range", value: "1.8–16.8 yrs" },
    ],
    highlights: [
      {
        title: "Transparent yields",
        body: "Every bond fund shows yield to maturity, duration and credit quality before you allocate a dollar.",
        icon: Percent,
      },
      {
        title: "Ladder building",
        body: "Split capital across short, intermediate and long maturities so rate moves are smoothed over time.",
        icon: BarChart3,
      },
      {
        title: "Credit spectrum",
        body: "Move from US Treasuries to investment-grade and high-yield credit depending on how much risk you want.",
        icon: Scale,
      },
      {
        title: "Portfolio ballast",
        body: "Long Treasuries often rise when equities fall, making them a useful hedge inside a mixed portfolio.",
        icon: ShieldCheck,
      },
    ],
    steps: [
      { title: "Pick your maturities", body: "Use the ladder tool to split income between short, intermediate and long bond funds." },
      { title: "Review yield and duration", body: "Compare yield to maturity against how much rate sensitivity you are willing to take." },
      { title: "Allocate capital", body: "Open positions from the trade ticket just like any other instrument; bonds support up to 3× leverage." },
      { title: "Rebalance over time", body: "As rate expectations change, shift weight between short and long rungs in a few clicks." },
    ],
    specs: [
      { label: "Instruments", value: "TLT, IEF, SHY, LQD, HYG" },
      { label: "Yield range", value: "4.18% – 7.35% YTM" },
      { label: "Max leverage", value: "3×" },
      { label: "Income", value: "Reflected in price; no separate coupon payout" },
      { label: "Credit", value: "US Treasury to high yield" },
    ],
    faqs: [
      { q: "What is yield to maturity?", a: "The annualised return you would earn holding the bond fund to maturity at today's price, assuming coupons are reinvested." },
      { q: "Why do bond prices fall when rates rise?", a: "Newer bonds pay more, so older lower-coupon bonds are worth less. Longer duration means greater sensitivity." },
      { q: "Do I receive coupon payments?", a: "This build expresses income through the fund price and your position P&L rather than separate cash coupons." },
      { q: "Are high-yield bonds safe?", a: "They carry greater credit and default risk than Treasuries. Higher yields are compensation for that risk, not a guarantee." },
    ],
    symbols: ["TLT", "IEF", "SHY", "LQD", "HYG"],
    demo: "bond",
    related: ["bonds", "etfs"],
  },
  {
    slug: "commodities",
    name: "Commodities",
    short: "Trade gold, silver, crude oil, natural gas and copper — the physical economy, priced in real time.",
    tagline: "The real economy, in one terminal.",
    description:
      "Commodities are driven by supply, demand, weather and geopolitics rather than earnings calls. Gain spot-style exposure to precious metals, energy and industrial metals with leverage up to 20× and tight simulated spreads.",
    icon: Gem,
    accent: "#fbbf24",
    group: "Invest",
    badge: "Physical markets",
    stats: [
      { label: "Markets", value: "5" },
      { label: "Sectors", value: "Metals · Energy" },
      { label: "Max leverage", value: "20×" },
    ],
    highlights: [
      {
        title: "Hard-asset hedge",
        body: "Gold and silver are widely watched as stores of value when inflation or geopolitical risk rises.",
        icon: ShieldCheck,
      },
      {
        title: "Energy exposure",
        body: "Trade WTI crude and natural gas, where inventories, OPEC decisions and weather drive large moves.",
        icon: Activity,
      },
      {
        title: "Industrial demand",
        body: "Copper tracks construction, wiring and electrification — a direct read on global industrial activity.",
        icon: Building2,
      },
      {
        title: "Flexible direction",
        body: "Go long or short with up to 20× leverage, and see liquidation price before you confirm.",
        icon: ArrowUpDown,
      },
    ],
    steps: [
      { title: "Choose a market", body: "Pick from metals, energy or industrial commodities on the market board." },
      { title: "Set margin and leverage", body: "Preview notional exposure, margin requirement and liquidation level in real time." },
      { title: "Open your position", body: "Positions mark to market continuously, with P&L visible on the dashboard." },
      { title: "Close when your thesis plays out", body: "Realised gains or losses settle immediately to your available balance." },
    ],
    specs: [
      { label: "Markets", value: "XAU, XAG, WTI, NATGAS, COPPER" },
      { label: "Max leverage", value: "20×" },
      { label: "Contract units", value: "Troy oz · barrel · MMBtu · lb" },
      { label: "Position fee", value: "0.05% of notional per side" },
      { label: "Trading hours", value: "24/5, with weekend gap risk" },
    ],
    faqs: [
      { q: "Do I take delivery of metal or oil?", a: "No. All commodity positions are cash-settled exposures priced from the simulated market, so there is no storage or delivery." },
      { q: "Why use leverage on commodities?", a: "Leverage lets a small margin control a larger notional position. It magnifies both gains and losses and moves liquidation closer." },
      { q: "What moves gold?", a: "Real interest rates, the US dollar, central-bank buying and geopolitical stress are the main drivers." },
      { q: "Are commodity markets open on weekends?", a: "In this simulator prices update continuously, though real-world commodity venues typically close over the weekend." },
    ],
    symbols: ["XAU/USD", "XAG/USD", "WTI/USD", "NATGAS/USD", "COPPER/USD"],
    demo: "trade",
    demoConfig: { symbol: "XAU/USD", maxLeverage: 20 },
    related: ["futures-trading", "etfs"],
  },
  {
    slug: "stocks",
    name: "Stocks",
    short: "Buy fractional shares of the world's most followed companies, long or short, with 5× leverage.",
    tagline: "Own a piece of the companies you follow.",
    description:
      "From AI hardware to consumer platforms and global banks, trade single-name equities with fractional sizing, transparent margin and instant settlement. Every ticket shows exactly what you control and what you risk.",
    icon: CandlestickChart,
    accent: "#5ba8ff",
    group: "Invest",
    badge: "Single names",
    stats: [
      { label: "Stocks", value: "8" },
      { label: "Exchanges", value: "NASDAQ · NYSE" },
      { label: "Max leverage", value: "5×" },
    ],
    highlights: [
      {
        title: "Fractional investing",
        body: "Size positions in dollars rather than whole shares, so a $500 stock is accessible with $25.",
        icon: Coins,
      },
      {
        title: "Long and short",
        body: "Express a bearish view as easily as a bullish one, with symmetric margin rules.",
        icon: ArrowUpDown,
      },
      {
        title: "Concentrated or diversified",
        body: "Hold single names for conviction, or pair them with ETFs for broader market exposure.",
        icon: PieChart,
      },
      {
        title: "Instant settlement",
        body: "Close a position and your margin plus P&L is available immediately — no T+2 wait.",
        icon: Zap,
      },
    ],
    steps: [
      { title: "Research a company", body: "Open any ticker for its chart, key statistics, sector and description." },
      { title: "Decide direction and size", body: "Choose long or short and enter the margin you want to commit; leverage is optional." },
      { title: "Confirm the ticket", body: "Review notional, fee, margin and liquidation price, then open the position." },
      { title: "Manage in portfolio", body: "Track unrealised P&L, close positions, and review closed trades in your history." },
    ],
    specs: [
      { label: "Stocks", value: "NVDA, AAPL, MSFT, TSLA, AMZN, GOOGL, META, JPM" },
      { label: "Sizing", value: "Fractional, from $10 notional" },
      { label: "Max leverage", value: "5×" },
      { label: "Position fee", value: "0.05% of notional per side" },
      { label: "Shorting", value: "Supported on all names" },
    ],
    faqs: [
      { q: "Do I receive dividends?", a: "No separate dividend is paid. Equity exposure is expressed through price movement inside the simulator." },
      { q: "What is a fractional share?", a: "A slice of a single share. Buying $25 of a $500 stock gives you 0.05 shares of exposure." },
      { q: "Can I short a stock?", a: "Yes. A short position profits when the price falls and loses when it rises, with the same fee and margin framework." },
      { q: "Are after-hours moves included?", a: "The simulated feed runs continuously, so charts and positions update outside regular exchange hours too." },
    ],
    symbols: ["NVDA", "AAPL", "MSFT", "TSLA", "AMZN", "GOOGL", "META", "JPM"],
    demo: "trade",
    demoConfig: { symbol: "NVDA", maxLeverage: 5 },
    related: ["stocks-etfs", "margin-trading"],
  },
  {
    slug: "bonds",
    name: "Bonds",
    short: "US Treasuries and corporate credit across the maturity curve, with clear yield and duration metrics.",
    tagline: "The fixed-income building blocks.",
    description:
      "Bonds are the income and ballast layer of a portfolio. Choose short, intermediate or long maturities, government or corporate credit, and see the trade-off between yield and interest-rate sensitivity in plain numbers.",
    icon: Banknote,
    accent: "#a3e635",
    group: "Income",
    badge: "Credit",
    stats: [
      { label: "Bond funds", value: "5" },
      { label: "Issuers", value: "US Treasury · Corporates" },
      { label: "Max leverage", value: "3×" },
    ],
    highlights: [
      {
        title: "Treasury curve",
        body: "Move from 1–3 year bills to 20+ year bonds and see how duration changes rate sensitivity.",
        icon: LineChart,
      },
      {
        title: "Corporate credit",
        body: "Investment-grade and high-yield baskets offer higher income with added default risk.",
        icon: Building2,
      },
      {
        title: "Duration as a dial",
        body: "Short duration protects capital; long duration gives more upside if yields fall.",
        icon: Gauge,
      },
      {
        title: "Clear risk labels",
        body: "Credit quality, duration and yield to maturity are shown on every instrument page.",
        icon: BadgeCheck,
      },
    ],
    steps: [
      { title: "Read the yield curve", body: "Compare short, intermediate and long Treasury funds side by side." },
      { title: "Match duration to your view", body: "Pick shorter maturities if you expect rates to rise, longer if you expect cuts." },
      { title: "Allocate and hold", body: "Open a position with up to 3× leverage and track its mark-to-market value." },
      { title: "Rebalance the sleeve", body: "Trim or extend duration as the rate outlook shifts." },
    ],
    specs: [
      { label: "Treasury funds", value: "SHY · IEF · TLT" },
      { label: "Credit funds", value: "LQD (IG) · HYG (high yield)" },
      { label: "Yield range", value: "4.18% – 7.35%" },
      { label: "Max leverage", value: "3×" },
      { label: "Settlement", value: "Instant, cash-settled" },
    ],
    faqs: [
      { q: "What is duration?", a: "A measure of how sensitive a bond's price is to interest-rate changes, expressed in years. Longer duration means bigger price swings." },
      { q: "Which is safer, Treasury or corporate?", a: "US Treasuries are backed by the US government and carry no default risk in nominal terms. Corporates pay more to compensate for credit risk." },
      { q: "What is investment grade?", a: "Bonds rated BBB− or higher. Below that they are considered high yield, or speculative." },
      { q: "Can I lose money in bonds?", a: "Yes. Prices move with rates, and corporate bonds can lose value if credit spreads widen or issuers default." },
    ],
    symbols: ["TLT", "IEF", "SHY", "LQD", "HYG"],
    demo: "bond",
    related: ["fixed-income", "etfs"],
  },
  {
    slug: "etfs",
    name: "ETFs",
    short: "Own entire indices in one ticker — S&P 500, Nasdaq 100, small caps and gold — with low fees.",
    tagline: "Diversification in a single line.",
    description:
      "An exchange-traded fund packages dozens or hundreds of securities into one tradable instrument. Use ETFs to build a core portfolio quickly, then tilt with individual stocks or sectors around it.",
    icon: PieChart,
    accent: "#22d3ee",
    group: "Invest",
    badge: "Baskets",
    stats: [
      { label: "ETFs", value: "5" },
      { label: "Holdings covered", value: "3,600+" },
      { label: "Expense ratios", value: "0.03–0.40%" },
    ],
    highlights: [
      {
        title: "Instant diversification",
        body: "One position gives you exposure to hundreds of companies, reducing single-name risk.",
        icon: Layers,
      },
      {
        title: "Low cost",
        body: "Expense ratios from 0.03% let you keep more of the return over time.",
        icon: Percent,
      },
      {
        title: "Style and size tilts",
        body: "Large-cap, tech-heavy, small-cap or gold — choose the slice of the market you want.",
        icon: BarChart3,
      },
      {
        title: "Model portfolios",
        body: "Combine a core index ETF with satellite positions and see the weight of each sleeve instantly.",
        icon: Sparkles,
      },
    ],
    steps: [
      { title: "Pick a core exposure", body: "Start with a broad market fund like SPY or VTI as the base of your portfolio." },
      { title: "Add tilts", body: "Overweight tech with QQQ, small caps with IWM, or gold with GLD." },
      { title: "Allocate and compare", body: "Use the basket tool to see how each weight changes the blend and expected fee." },
      { title: "Open and track", body: "Trade the basket as separate positions and monitor allocation on your portfolio page." },
    ],
    specs: [
      { label: "ETFs", value: "SPY, QQQ, VTI, IWM, GLD" },
      { label: "Expense ratios", value: "0.03% – 0.40%" },
      { label: "Max leverage", value: "5×" },
      { label: "Settlement", value: "Instant, cash-settled" },
      { label: "Dividends", value: "Reflected in price" },
    ],
    faqs: [
      { q: "What is an expense ratio?", a: "The annual fee an ETF charges, expressed as a percentage of assets. It is deducted from the fund's value over time." },
      { q: "SPY or VTI?", a: "SPY tracks the 500 largest US companies. VTI covers the whole US market, including mid and small caps, at a lower fee." },
      { q: "Can I trade ETFs with leverage?", a: "Yes, up to 5× on all ETF instruments, under the same margin rules as stocks." },
      { q: "Is GLD the same as gold?", a: "GLD tracks the price of gold bullion but trades like a share. For direct spot exposure, use XAU/USD under Commodities." },
    ],
    symbols: ["SPY", "QQQ", "VTI", "IWM", "GLD"],
    demo: "basket",
    related: ["stocks-etfs", "bonds"],
  },
  {
    slug: "futures-trading",
    name: "Futures Trading",
    short: "Leveraged contracts on equity indices, crude oil, gold and long bonds — with fixed tick values.",
    tagline: "Trade the contract, not the asset.",
    description:
      "Futures give you leveraged exposure to an index, commodity or rate instrument with a defined contract size. Control a large notional position with a fraction of the capital, and see exactly where your margin runs out.",
    icon: Timer,
    accent: "#f472b6",
    group: "Trade",
    badge: "Derivatives",
    stats: [
      { label: "Contracts", value: "5" },
      { label: "Asset classes", value: "Indices · Energy · Metals · Rates" },
      { label: "Max leverage", value: "20×" },
    ],
    highlights: [
      {
        title: "Capital efficiency",
        body: "A small margin controls a full contract. The ticket shows notional, margin and leverage together.",
        icon: Gauge,
      },
      {
        title: "Two-way markets",
        body: "Go long to add risk or short to hedge. Futures are equally liquid in both directions.",
        icon: ArrowUpDown,
      },
      {
        title: "Tick-based pricing",
        body: "Each contract lists its tick size and value, so you know the dollar impact of every move.",
        icon: Calculator,
      },
      {
        title: "Liquidation preview",
        body: "Before you open, see the price at which your margin would be fully consumed.",
        icon: ShieldCheck,
      },
    ],
    steps: [
      { title: "Select a contract", body: "Choose ES, NQ, CL, GC or ZB from the futures board." },
      { title: "Size the notional", body: "Enter the exposure you want to control; the ticket derives margin from your chosen leverage." },
      { title: "Check the liquidation level", body: "The preview updates as you change leverage, so risk is explicit before you confirm." },
      { title: "Monitor and close", body: "Track unrealised P&L live and close to settle margin and profit or loss." },
    ],
    specs: [
      { label: "Contracts", value: "ES, NQ, CL, GC, ZB" },
      { label: "Max leverage", value: "20×" },
      { label: "Fee", value: "0.05% of notional per side" },
      { label: "Settlement", value: "Cash-settled, instant" },
      { label: "Expiry", value: "Simulated continuous contract" },
    ],
    faqs: [
      { q: "What is a futures contract?", a: "An agreement to buy or sell an asset at a set price later. Here it is simulated as a leveraged cash-settled position." },
      { q: "What does leverage do?", a: "It multiplies exposure per dollar of margin. At 20×, a 5% adverse move wipes out the full margin." },
      { q: "What is a tick?", a: "The minimum price increment. Each contract has a fixed dollar value per tick, listed on its instrument page." },
      { q: "Do futures expire in this build?", a: "No. Contracts are treated as continuous, so there is no roll or expiry management." },
    ],
    symbols: ["ES=F", "NQ=F", "CL=F", "GC=F", "ZB=F"],
    demo: "leverage",
    demoConfig: { product: "futures", symbol: "ES=F", maxLeverage: 20 },
    related: ["margin-trading", "commodities"],
  },
  {
    slug: "margin-trading",
    name: "Margin Trading",
    short: "Borrow against your balance to amplify exposure across stocks, crypto, forex and commodities.",
    tagline: "More exposure per dollar. More risk per move.",
    description:
      "Margin trading lets you post a fraction of a position's value and borrow the rest. Use it to scale a high-conviction idea without tying up all your capital — while keeping liquidation distance in clear view.",
    icon: Scale,
    accent: "#ff6b7a",
    group: "Trade",
    badge: "Leverage",
    stats: [
      { label: "Eligible markets", value: "All 7 classes" },
      { label: "Leverage range", value: "1× – 20×" },
      { label: "Margin locked", value: "Per position" },
    ],
    highlights: [
      {
        title: "Leverage you control",
        body: "Dial leverage from 1× to the instrument maximum and watch margin and exposure recalculate instantly.",
        icon: Gauge,
      },
      {
        title: "Isolated positions",
        body: "Each position locks its own margin, so a loss on one trade cannot draw on the rest of your balance.",
        icon: Lock,
      },
      {
        title: "Cross-asset",
        body: "Use the same margin mechanic on equities, crypto, FX, commodities, bonds and ETFs.",
        icon: Globe2,
      },
      {
        title: "Explicit liquidation",
        body: "Every ticket shows the liquidation price and the distance to it before you confirm.",
        icon: ShieldCheck,
      },
    ],
    steps: [
      { title: "Choose an eligible market", body: "Pick any instrument and decide how much margin to commit." },
      { title: "Set leverage", body: "Move the leverage slider; notional, fee and liquidation price update live." },
      { title: "Open with margin", body: "Margin is locked from your balance and the rest stays available for other trades." },
      { title: "Close or get liquidated", body: "Close manually at any time, or let the engine close the position if margin is exhausted." },
    ],
    specs: [
      { label: "Eligible assets", value: "All listed instruments" },
      { label: "Leverage caps", value: "Stocks/ETFs 5× · Crypto 10× · FX/Commodities/Futures 20–30×" },
      { label: "Margin mode", value: "Isolated per position" },
      { label: "Fee", value: "0.05% of notional per side" },
      { label: "Liquidation", value: "Automatic at 100% margin loss" },
    ],
    faqs: [
      { q: "What is margin?", a: "The capital set aside as collateral for a leveraged position. It is returned to your balance when the position closes." },
      { q: "What is isolated margin?", a: "Margin assigned to one position only. Worst case, you lose that margin and nothing else." },
      { q: "How is liquidation price calculated?", a: "For a long: entry × (1 − 1/leverage). For a short: entry × (1 + 1/leverage), before fees." },
      { q: "Is margin trading risky?", a: "Yes. Leverage magnifies losses as well as gains, and a modest adverse move can consume your entire margin." },
    ],
    symbols: ["NVDA", "BTC/USD", "EUR/USD", "XAU/USD", "SPY"],
    demo: "leverage",
    demoConfig: { product: "margin", symbol: "NVDA", maxLeverage: 5 },
    related: ["stocks", "futures-trading"],
  },
  {
    slug: "forex-trading",
    name: "Forex Trading",
    short: "Trade the world's major currency pairs with pip-precision pricing and up to 30× leverage.",
    tagline: "The world's most liquid market.",
    description:
      "Foreign exchange is the largest market on earth, driven by interest rates, inflation and growth differentials. Trade major pairs with pip-level precision, see pip values and margin requirements up front, and size positions like a professional.",
    icon: Globe2,
    accent: "#2dd4a7",
    group: "Trade",
    badge: "Currencies",
    stats: [
      { label: "Pairs", value: "5" },
      { label: "Max leverage", value: "30×" },
      { label: "Spread from", value: "0.6 pips" },
    ],
    highlights: [
      {
        title: "Pip precision",
        body: "Prices quoted to the fourth decimal, with pip value and spread shown on every pair.",
        icon: Activity,
      },
      {
        title: "High leverage",
        body: "Up to 30× on majors, so a modest margin can control a meaningful currency position.",
        icon: Gauge,
      },
      {
        title: "Rate-driven markets",
        body: "Follow central-bank policy and rate differentials — the core drivers of currency moves.",
        icon: Percent,
      },
      {
        title: "Built-in calculator",
        body: "See how lot size, leverage and a pip move translate into dollar P&L before you trade.",
        icon: Calculator,
      },
    ],
    steps: [
      { title: "Pick a pair", body: "Choose EUR/USD, GBP/USD, USD/JPY, AUD/USD or USD/CAD." },
      { title: "Size in lots or notional", body: "Use the pip calculator to understand the dollar value of each pip before entering." },
      { title: "Set margin and open", body: "Choose leverage up to 30× and open the position from the standard ticket." },
      { title: "Manage the trade", body: "Monitor P&L in real time and close whenever your view changes." },
    ],
    specs: [
      { label: "Pairs", value: "EUR/USD, GBP/USD, USD/JPY, AUD/USD, USD/CAD" },
      { label: "Max leverage", value: "30×" },
      { label: "Pricing", value: "4 decimals (2 for JPY pairs)" },
      { label: "Fee", value: "0.05% of notional per side" },
      { label: "Settlement", value: "Instant, cash-settled" },
    ],
    faqs: [
      { q: "What is a pip?", a: "The fourth decimal place for most pairs, and the second for JPY pairs. It is the standard unit for measuring currency moves." },
      { q: "What is a lot?", a: "A standard lot is 100,000 units of the base currency. Pip value depends on the pair and lot size." },
      { q: "Why is forex leveraged?", a: "Currency moves are typically small, so leverage is used to make exposure meaningful relative to margin." },
      { q: "Are swaps charged?", a: "No overnight swap is applied in this build. The only cost is the per-trade fee shown on the ticket." },
    ],
    symbols: ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD"],
    demo: "forex",
    related: ["margin-trading", "commodities"],
  },
];

export const FEATURE_BY_SLUG = new Map(FEATURES.map((f) => [f.slug, f]));

/** The original ten feature sectors — only these are featured on the public homepage. */
export const INITIAL_FEATURE_SLUGS = new Set(FEATURES.map((f) => f.slug));

export function getFeature(slug: string): Feature | undefined {
  return FEATURE_BY_SLUG.get(slug);
}

export const FEATURE_GROUPS: { label: string; slugs: string[] }[] = [
  { label: "Invest", slugs: ["stocks-etfs", "stocks", "etfs", "crypto-assets", "commodities"] },
  { label: "Income", slugs: ["fixed-income", "bonds"] },
  { label: "Trade", slugs: ["futures-trading", "margin-trading", "forex-trading"] },
];

export const FEATURE_NAV = FEATURE_GROUPS.map((group) => ({
  label: group.label,
  items: group.slugs.map((slug) => FEATURE_BY_SLUG.get(slug)!).filter(Boolean),
}));

export const FEATURE_ICONS: Record<string, LucideIcon> = {
  stocks: CandlestickChart,
  etfs: Layers,
  bonds: Landmark,
  commodities: Gem,
  crypto: Bitcoin,
  forex: Globe2,
  futures: Timer,
  margin: Scale,
  income: Percent,
  shield: ShieldCheck,
  trend: TrendingUp,
  swap: ArrowLeftRight,
  wallet: Wallet,
  chart: BarChart3,
  spark: Sparkles,
  clock: Clock,
  zap: Zap,
  lock: Lock,
  gauge: Gauge,
  cash: CircleDollarSign,
  bank: Banknote,
  building: Building2,
  coins: Coins,
  pie: PieChart,
  repeat: Repeat,
  calc: Calculator,
  globe: Globe2,
  activity: Activity,
  percent: Percent,
  scale: Scale,
  landmark: Landmark,
  layers: Layers,
  gem: Gem,
  bitcoin: Bitcoin,
  timer: Timer,
  candlestick: CandlestickChart,
};
