import {
  ArrowLeftRight,
  BadgeCheck,
  Bell,
  Bot,
  CandlestickChart,
  CircleDollarSign,
  CreditCard,
  FileText,
  Gift,
  Globe,
  Handshake,
  HelpCircle,
  History,
  Home,
  LayoutDashboard,
  Layers,
  LifeBuoy,
  Mail,
  Megaphone,
  Newspaper,
  Palette,
  PieChart,
  Receipt,
  RotateCcw,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export type NavEntry = {
  href: string;
  label: string;
  icon: LucideIcon;
  submenu?: { href: string; label: string; icon: LucideIcon }[];
};

export const SETTINGS_SUBMENU: NavEntry["submenu"] = [
  { href: "/app/settings?tab=profile", label: "Profile & KYC", icon: UserRound },
  { href: "/app/settings?tab=security", label: "Security", icon: ShieldCheck },
  { href: "/app/settings?tab=notifications", label: "Notifications", icon: Bell },
  { href: "/app/settings?tab=preferences", label: "Preferences", icon: SlidersHorizontal },
  { href: "/app/settings?tab=appearance", label: "Appearance", icon: Palette },
  { href: "/app/help", label: "Help & Support", icon: LifeBuoy },
];

export const PORTFOLIO_SUBMENU: NavEntry["submenu"] = [
  { href: "/app/portfolio", label: "Overview", icon: PieChart },
  { href: "/app/portfolio/forex", label: "Forex Terminal", icon: CandlestickChart },
  { href: "/app/portfolio/margin", label: "Margin Terminal", icon: Layers },
  { href: "/app/portfolio/futures", label: "Futures Terminal", icon: CircleDollarSign },
  { href: "/app/portfolio/history", label: "Trade History", icon: History },
];

export const TRADE_SUBMENU: NavEntry["submenu"] = [
  { href: "/app/trade", label: "Trading Terminal", icon: CandlestickChart },
  { href: "/app/markets", label: "Live Markets", icon: CircleDollarSign },
];

export const USER_NAV: NavEntry[] = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/trade", label: "Trade", icon: CandlestickChart, submenu: TRADE_SUBMENU },
  { href: "/app/portfolio", label: "Trade Portfolio", icon: PieChart, submenu: PORTFOLIO_SUBMENU },
  { href: "/app/bots", label: "SpotGride Bots", icon: Bot },
  { href: "/app/plans", label: "Auto Trading Plans", icon: Layers },
  { href: "/app/bonuses", label: "Bonuses & Rewards", icon: Gift },
  { href: "/app/recovery", label: "Fund Recovery", icon: RotateCcw },
  { href: "/app/ambassador", label: "Ambassador", icon: Handshake },
  { href: "/app/deposits", label: "Deposits", icon: CreditCard },
  { href: "/app/withdrawals", label: "Withdrawals", icon: Wallet },
  { href: "/app/transactions", label: "Transactions", icon: Receipt },
  { href: "/app/transfers", label: "Transfers", icon: ArrowLeftRight },
  { href: "/app/referrals", label: "Referrals", icon: Users },
  { href: "/app/settings", label: "Settings", icon: Settings, submenu: SETTINGS_SUBMENU },
  { href: "/app/help", label: "Help & Support", icon: HelpCircle },
];

export const USER_MOBILE_NAV: NavEntry[] = [
  { href: "/app", label: "Home", icon: LayoutDashboard },
  { href: "/app/markets", label: "Markets", icon: CircleDollarSign },
  { href: "/app/portfolio", label: "Portfolio", icon: PieChart },
  { href: "/app/bots", label: "Bots", icon: Bot },
  { href: "/app/plans", label: "Plans", icon: Layers },
];

export const ADMIN_NAV: NavEntry[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/plans", label: "Plans & Bots", icon: Layers },
  { href: "/admin/sectors", label: "Trade Sectors", icon: Globe },
  { href: "/admin/trade-portfolio", label: "Trade Portfolio", icon: PieChart },
  { href: "/admin/bonuses", label: "Bonuses", icon: Gift },
  { href: "/admin/referrals", label: "Referral Levels", icon: Users },
  { href: "/admin/transfers", label: "Transfers", icon: ArrowLeftRight },
  { href: "/admin/deposits", label: "Deposit Methods", icon: CreditCard },
  { href: "/admin/withdrawals", label: "Withdrawal Methods", icon: Wallet },
  { href: "/admin/transactions", label: "Transactions", icon: Receipt },
  { href: "/admin/kyc", label: "KYC Verification", icon: BadgeCheck },
  { href: "/admin/recovery", label: "Fund Recovery", icon: RotateCcw },
  { href: "/admin/ambassador", label: "Ambassador", icon: Handshake },
  { href: "/admin/blog", label: "Blog Posts", icon: Newspaper },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/languages", label: "Languages", icon: Globe },
  { href: "/admin/general", label: "General Settings", icon: SlidersHorizontal },
  { href: "/admin/homepage", label: "Homepage Editor", icon: Home },
  { href: "/admin/emails", label: "Email Flow", icon: Mail },
  { href: "/admin/trading", label: "Trading Desk", icon: CandlestickChart },
  { href: "/admin/markets", label: "Markets", icon: FileText },
  { href: "/admin/notifications", label: "Broadcasts", icon: Megaphone },
  { href: "/admin/support", label: "Support Tickets", icon: LifeBuoy },
  { href: "/admin/controls", label: "User-End Controls", icon: ShieldCheck },
  { href: "/admin/settings", label: "Fees & Limits", icon: Settings },
];

export const ADMIN_MOBILE_NAV: NavEntry[] = [
  { href: "/admin", label: "Home", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/kyc", label: "KYC", icon: BadgeCheck },
  { href: "/admin/trade-portfolio", label: "Portfolio", icon: PieChart },
  { href: "/admin/general", label: "Settings", icon: SlidersHorizontal },
];
