import {
  ArrowLeftRight,
  Bell,
  Bot,
  CandlestickChart,
  CircleDollarSign,
  CreditCard,
  Gift,
  HelpCircle,
  Layers,
  Mail,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  PieChart,
  Receipt,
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
  { href: "/app/settings?tab=appearance", label: "Appearance", icon: Settings },
  { href: "/app/help", label: "Help & Support", icon: LifeBuoy },
];

export const USER_NAV: NavEntry[] = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/markets", label: "Markets", icon: CircleDollarSign },
  { href: "/app/trade", label: "Trade", icon: CandlestickChart },
  { href: "/app/portfolio", label: "Portfolio", icon: PieChart },
  { href: "/app/bots", label: "AI Bots", icon: Bot },
  { href: "/app/plans", label: "Feature Plans", icon: Layers },
  { href: "/app/bonuses", label: "Bonuses & Rewards", icon: Gift },
  { href: "/app/deposits", label: "Deposits", icon: CreditCard },
  { href: "/app/withdrawals", label: "Withdrawals", icon: Wallet },
  { href: "/app/transactions", label: "Transactions", icon: Receipt },
  { href: "/app/transfers", label: "Transfers", icon: ArrowLeftRight },
  { href: "/app/referrals", label: "Referrals", icon: Gift },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
  { href: "/app/settings", label: "Settings", icon: Settings, submenu: SETTINGS_SUBMENU },
  { href: "/app/help", label: "Help & Support", icon: HelpCircle },
];

export const USER_MOBILE_NAV: NavEntry[] = [
  { href: "/app", label: "Home", icon: LayoutDashboard },
  { href: "/app/markets", label: "Markets", icon: CircleDollarSign },
  { href: "/app/trade", label: "Trade", icon: CandlestickChart },
  { href: "/app/portfolio", label: "Portfolio", icon: PieChart },
  { href: "/app/bots", label: "Bots", icon: Bot },
];

export const ADMIN_NAV: NavEntry[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/plans", label: "Plans & Bots", icon: Layers },
  { href: "/admin/bonuses", label: "Bonuses", icon: Gift },
  { href: "/admin/referrals", label: "Referral Levels", icon: Users },
  { href: "/admin/transfers", label: "Transfers", icon: ArrowLeftRight },
  { href: "/admin/deposits", label: "Deposit Methods", icon: CreditCard },
  { href: "/admin/withdrawals", label: "Withdrawal Methods", icon: Wallet },
  { href: "/admin/emails", label: "Email Flow", icon: Mail },
  { href: "/admin/trading", label: "Trading Desk", icon: CandlestickChart },
  { href: "/admin/markets", label: "Markets", icon: SlidersHorizontal },
  { href: "/admin/notifications", label: "Broadcasts", icon: Megaphone },
  { href: "/admin/support", label: "Support Tickets", icon: LifeBuoy },
  { href: "/admin/controls", label: "User-End Controls", icon: ShieldCheck },
  { href: "/admin/settings", label: "Fees & Limits", icon: Settings },
];

export const ADMIN_MOBILE_NAV: NavEntry[] = [
  { href: "/admin", label: "Home", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/trading", label: "Trading", icon: CandlestickChart },
  { href: "/admin/markets", label: "Markets", icon: SlidersHorizontal },
  { href: "/admin/controls", label: "Controls", icon: ShieldCheck },
];
