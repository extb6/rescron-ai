import type { MenuLocation, MenuNode } from "./menu-types";

/** Default public navbar. `Trade Sectors` keeps its dynamic sector dropdown in the navbar. */
export const DEFAULT_FRONTEND_MENU: MenuNode[] = [
  { id: "fe-home", label: "Home", href: "/", icon: "Home", visible: true },
  { id: "fe-sectors", label: "Trade Sectors", href: "/trade-sectors", icon: "Layers", visible: true },
  { id: "fe-plans", label: "Explore Plans", href: "/plans", icon: "TrendingUp", visible: true },
  { id: "fe-blog", label: "Blog", href: "/blog", icon: "Newspaper", visible: true },
  { id: "fe-faqs", label: "FAQs", href: "/faqs", icon: "HelpCircle", visible: true },
  {
    id: "fe-company",
    label: "Company",
    href: "/about",
    icon: "Building2",
    visible: true,
    children: [
      { id: "fe-company-about", label: "About Us", href: "/about", icon: "Building2", visible: true },
      { id: "fe-company-license", label: "License & Regulation", href: "/license", icon: "ShieldCheck", visible: true },
      { id: "fe-company-faqs", label: "FAQs", href: "/faqs", icon: "HelpCircle", visible: true },
      { id: "fe-company-blog", label: "Blog", href: "/blog", icon: "Newspaper", visible: true },
      { id: "fe-company-privacy", label: "Privacy Policy", href: "/privacy-policy", icon: "FileText", visible: true },
      { id: "fe-company-contact", label: "Contact", href: "/contact", icon: "Mail", visible: true },
    ],
  },
];

/** Default user dashboard sidebar. */
export const DEFAULT_USER_MENU: MenuNode[] = [
  { id: "user-dashboard", label: "Dashboard", href: "/app", icon: "LayoutDashboard", visible: true },
  {
    id: "user-trade",
    label: "Trade",
    href: "/app/trade",
    icon: "CandlestickChart",
    visible: true,
    children: [
      { id: "user-trade-terminal", label: "Trading Terminal", href: "/app/trade", icon: "CandlestickChart", visible: true },
      { id: "user-trade-markets", label: "Live Markets", href: "/app/markets", icon: "CircleDollarSign", visible: true },
    ],
  },
  {
    id: "user-portfolio",
    label: "Trade Portfolio",
    href: "/app/portfolio",
    icon: "PieChart",
    visible: true,
    children: [
      { id: "user-portfolio-overview", label: "Overview", href: "/app/portfolio", icon: "PieChart", visible: true },
      { id: "user-portfolio-forex", label: "Forex Terminal", href: "/app/portfolio/forex", icon: "CandlestickChart", visible: true },
      { id: "user-portfolio-margin", label: "Margin Terminal", href: "/app/portfolio/margin", icon: "Layers", visible: true },
      { id: "user-portfolio-futures", label: "Futures Terminal", href: "/app/portfolio/futures", icon: "CircleDollarSign", visible: true },
      { id: "user-portfolio-history", label: "Trade History", href: "/app/portfolio/history", icon: "History", visible: true },
    ],
  },
  { id: "user-bots", label: "SpotGride Bots", href: "/app/bots", icon: "Bot", visible: true },
  { id: "user-plans", label: "Auto Trading Plans", href: "/app/plans", icon: "Layers", visible: true },
  { id: "user-recovery", label: "Fund Recovery", href: "/app/recovery", icon: "RotateCcw", visible: true },
  { id: "user-ambassador", label: "Ambassador", href: "/app/ambassador", icon: "Handshake", visible: true },
  { id: "user-deposits", label: "Deposits", href: "/app/deposits", icon: "CreditCard", visible: true },
  { id: "user-withdrawals", label: "Withdrawals", href: "/app/withdrawals", icon: "Wallet", visible: true },
  { id: "user-transactions", label: "Transactions", href: "/app/transactions", icon: "Receipt", visible: true },
  { id: "user-transfers", label: "Transfers", href: "/app/transfers", icon: "ArrowLeftRight", visible: true },
  { id: "user-referrals", label: "Referrals", href: "/app/referrals", icon: "Users", visible: true },
  {
    id: "user-settings",
    label: "Settings",
    href: "/app/settings",
    icon: "Settings",
    visible: true,
    children: [
      { id: "user-settings-profile", label: "Profile & KYC", href: "/app/settings?tab=profile", icon: "UserRound", visible: true },
      { id: "user-settings-security", label: "Security", href: "/app/settings?tab=security", icon: "ShieldCheck", visible: true },
      { id: "user-settings-notifications", label: "Notifications", href: "/app/settings?tab=notifications", icon: "Bell", visible: true },
      { id: "user-settings-preferences", label: "Preferences", href: "/app/settings?tab=preferences", icon: "SlidersHorizontal", visible: true },
      { id: "user-settings-appearance", label: "Appearance", href: "/app/settings?tab=appearance", icon: "Palette", visible: true },
      { id: "user-settings-help", label: "Help & Support", href: "/app/help", icon: "LifeBuoy", visible: true },
    ],
  },
  { id: "user-help", label: "Help & Support", href: "/app/help", icon: "HelpCircle", visible: true },
];

/** Default admin console sidebar — grouped like the reference design. */
export const DEFAULT_ADMIN_MENU: MenuNode[] = [
  { id: "admin-overview", label: "Overview", href: "/admin", icon: "LayoutDashboard", visible: true },
  {
    id: "admin-users",
    label: "Users",
    href: "/admin/users",
    icon: "Users",
    visible: true,
    children: [
      { id: "admin-users-all", label: "User Management", href: "/admin/users", icon: "Users", visible: true },
      { id: "admin-users-kyc", label: "KYC Verification", href: "/admin/kyc", icon: "BadgeCheck", visible: true },
      { id: "admin-users-referrals", label: "Referral Levels", href: "/admin/referrals", icon: "Share2", visible: true },
      { id: "admin-users-bonuses", label: "Bonuses", href: "/admin/bonuses", icon: "Gift", visible: true },
      { id: "admin-users-ambassador", label: "Ambassador", href: "/admin/ambassador", icon: "Handshake", visible: true },
    ],
  },
  {
    id: "admin-finance",
    label: "Finance",
    href: "/admin/deposits",
    icon: "Wallet",
    visible: true,
    children: [
      { id: "admin-finance-deposits", label: "Deposit Methods", href: "/admin/deposits", icon: "CreditCard", visible: true },
      { id: "admin-finance-withdrawals", label: "Withdrawal Methods", href: "/admin/withdrawals", icon: "Banknote", visible: true },
      { id: "admin-finance-transactions", label: "Transactions", href: "/admin/transactions", icon: "Receipt", visible: true },
      { id: "admin-finance-transfers", label: "Transfers", href: "/admin/transfers", icon: "ArrowLeftRight", visible: true },
      { id: "admin-finance-recovery", label: "Fund Recovery", href: "/admin/recovery", icon: "RotateCcw", visible: true },
    ],
  },
  {
    id: "admin-trading",
    label: "Trading",
    href: "/admin/trading",
    icon: "CandlestickChart",
    visible: true,
    children: [
      { id: "admin-trading-desk", label: "Trading Desk", href: "/admin/trading", icon: "CandlestickChart", visible: true },
      { id: "admin-trading-portfolio", label: "Trade Portfolio", href: "/admin/trade-portfolio", icon: "PieChart", visible: true },
      { id: "admin-trading-sectors", label: "Trade Sectors", href: "/admin/sectors", icon: "Globe", visible: true },
      { id: "admin-trading-markets", label: "Markets", href: "/admin/markets", icon: "BarChart3", visible: true },
      { id: "admin-trading-plans", label: "Plans & Bots", href: "/admin/plans", icon: "Layers", visible: true },
    ],
  },
  {
    id: "admin-content",
    label: "Content",
    href: "/admin/blog",
    icon: "Newspaper",
    visible: true,
    children: [
      { id: "admin-content-blog", label: "Blog Posts", href: "/admin/blog", icon: "Newspaper", visible: true },
      { id: "admin-content-faqs", label: "FAQs", href: "/admin/faqs", icon: "HelpCircle", visible: true },
      { id: "admin-content-homepage", label: "Homepage Editor", href: "/admin/homepage", icon: "Home", visible: true },
      { id: "admin-content-languages", label: "Languages", href: "/admin/languages", icon: "Languages", visible: true },
      { id: "admin-content-emails", label: "Email Flow", href: "/admin/emails", icon: "Mail", visible: true },
      { id: "admin-content-broadcasts", label: "Broadcasts", href: "/admin/notifications", icon: "Megaphone", visible: true },
    ],
  },
  { id: "admin-support", label: "Support", href: "/admin/support", icon: "LifeBuoy", visible: true },
  {
    id: "admin-settings",
    label: "Settings",
    href: "/admin/general",
    icon: "Settings",
    visible: true,
    children: [
      { id: "admin-settings-general", label: "General Settings", href: "/admin/general", icon: "SlidersHorizontal", visible: true },
      { id: "admin-settings-fees", label: "Fees & Limits", href: "/admin/settings", icon: "Settings", visible: true },
      { id: "admin-settings-controls", label: "User-End Controls", href: "/admin/controls", icon: "ShieldCheck", visible: true },
      { id: "admin-settings-menus", label: "Menu Settings", href: "/admin/menus", icon: "ListTree", visible: true },
    ],
  },
];

export const DEFAULT_MENUS: Record<MenuLocation, MenuNode[]> = {
  frontend: DEFAULT_FRONTEND_MENU,
  user: DEFAULT_USER_MENU,
  admin: DEFAULT_ADMIN_MENU,
};

/** Sticky bottom tabs — not editable from the menu manager (kept intentionally short). */
export const DEFAULT_USER_MOBILE_NAV: MenuNode[] = [
  { id: "m-overview", label: "Overview", href: "/app", icon: "LayoutGrid", visible: true },
  { id: "m-trade", label: "Trade", href: "/app/trade", icon: "CandlestickChart", visible: true },
  { id: "m-deposit", label: "Deposit", href: "/app/deposits", icon: "ArrowDownToLine", visible: true },
  { id: "m-bots", label: "Bots", href: "/app/bots", icon: "Bot", visible: true },
  { id: "m-referrals", label: "Referrals", href: "/app/referrals", icon: "UserPlus", visible: true },
];

export const DEFAULT_ADMIN_MOBILE_NAV: MenuNode[] = [
  { id: "am-overview", label: "Overview", href: "/admin", icon: "LayoutGrid", visible: true },
  { id: "am-users", label: "Users", href: "/admin/users", icon: "Users", visible: true },
  { id: "am-kyc", label: "KYC", href: "/admin/kyc", icon: "BadgeCheck", visible: true },
  { id: "am-portfolio", label: "Portfolio", href: "/admin/trade-portfolio", icon: "PieChart", visible: true },
  { id: "am-menus", label: "Menus", href: "/admin/menus", icon: "ListTree", visible: true },
];
