export type User = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: "user" | "admin";
  balance: number;
  bonus_balance?: number;
  referral_level?: number;
  referral_code: string;
  referred_by: number | null;
  kyc_status: string;
  status?: string;
  created_at: string;
  admin_role?: string | null;
  phone?: string | null;
  country?: string | null;
  whatsapp?: string | null;
  telegram?: string | null;
  zangi?: string | null;
  email_verified?: boolean | null;
  ambassador_status?: string | null;
  ambassador_since?: string | null;
  trading_blocked?: boolean | null;
  avatar_url?: string | null;
};

export type Bot = {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  daily_min: number;
  daily_max: number;
  min: number;
  max: number;
  duration: number;
  duration_type: string;
  status: boolean;
  color: string;
  logo: string;
  unlock_level?: number;
};

export type Activation = {
  id: number;
  user_id: number;
  bot_id: number;
  capital: number;
  balance: number;
  profit: number;
  expires_at: string;
  status: string;
  last_accrued_at: string;
  created_at: string;
  bot_name?: string;
  bot_color?: string;
};

export type Transaction = {
  id: number;
  user_id: number;
  type: "credit" | "debit";
  amount: number;
  description: string;
  status: string;
  created_at: string;
};

export type Deposit = {
  id: number;
  user_id: number;
  ref: string;
  method: string;
  amount: number;
  fee: number;
  status: string;
  address: string;
  created_at: string;
  user_email?: string;
  user_name?: string;
};

export type Withdrawal = {
  id: number;
  user_id: number;
  ref: string;
  method: string;
  address: string;
  amount: number;
  fee: number;
  status: string;
  created_at: string;
  user_email?: string;
  user_name?: string;
};
