export type TransactionType = "income" | "expense";
export type TransactionScope = "shared" | "personal";
export type CoupleRole = "owner" | "partner";
export type InvitationStatus = "pending" | "accepted" | "expired" | "revoked";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_color: string;
  avatar_emoji: string;
  created_at: string;
  updated_at: string;
}

export interface Couple {
  id: string;
  name: string;
  currency: string;
  created_by: string;
  anniversary_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoupleMember {
  id: string;
  couple_id: string;
  user_id: string;
  role: CoupleRole;
  is_active: boolean;
  joined_at: string;
  left_at: string | null;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Category {
  id: string;
  couple_id: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  couple_id: string;
  created_by: string;
  paid_by: string;
  type: TransactionType;
  scope?: TransactionScope;
  /** Stored as BIGINT in PostgreSQL (integer IDR, e.g. 1500000 = Rp1.500.000) */
  amount: number;
  category_id: string;
  description: string;
  occurred_on: string;
  created_at: string;
  updated_at: string;
  category?: Category;
  creator_profile?: Profile;
  payer_profile?: Profile;
  /** Emoji reactions by user ID: { [userId]: "❤️" | "🙌" | "💸" | "😂" | "👍" } */
  reactions?: Record<string, string>;
  /** Optional wallet / payment source label (e.g. "Cash", "BCA", "Bank Jago", "GoPay") */
  wallet_name?: string;
}

export interface Budget {
  id: string;
  couple_id: string;
  category_id: string | null;
  /** Format: YYYY-MM */
  month_year: string;
  /** Stored as BIGINT in PostgreSQL (integer IDR) */
  amount_limit: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  category?: Category | null;
}

export interface SavingsGoal {
  id: string;
  couple_id: string;
  name: string;
  /** Stored as BIGINT in PostgreSQL (integer IDR) */
  target_amount: number;
  /** Stored as BIGINT in PostgreSQL (integer IDR) */
  current_amount: number;
  target_date: string | null;
  icon: string;
  color: string;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  /** Cumulative savings contribution per partner user ID */
  withdrawn_amount?: number;
  contributions?: Record<string, number>;
}

export interface DreamPlannerPresetTemplate {
  id: string;
  name: string;
  icon: string;
  color: string;
  suggestedTarget: number;
  isCustom?: boolean;
}

export interface DreamPlannerSettings {
  couple_id: string;
  custom_presets: DreamPlannerPresetTemplate[];
  preset_overrides: Record<string, DreamPlannerPresetTemplate>;
  hidden_preset_ids: string[];
  updated_by?: string;
  updated_at: string;
}

export interface RecurringBill {
  id: string;
  couple_id: string;
  name: string;
  amount: number;
  category_id: string;
  due_day: number; // 1..31
  paid_by: string;
  scope: TransactionScope;
  wallet_name?: string;
  last_paid_month?: string; // YYYY-MM
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface Invitation {
  id: string;
  couple_id: string;
  code: string;
  invited_by: string;
  invited_email: string | null;
  status: InvitationStatus;
  used_by: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

export interface InvitationPreview {
  invitation_id: string;
  couple_id: string;
  couple_name: string;
  inviter_name: string;
  expires_at: string;
  status: InvitationStatus;
}

export interface PartnerFinancialBreakdown {
  userId: string;
  fullName: string;
  avatarColor: string;
  avatarEmoji: string;
  role: CoupleRole;
  incomePaid: number;
  expensePaid: number;
  netCashFlow: number;
  transactionsLoggedCount: number;
  transactionsPaidCount: number;
}

export interface CategorySpendingBreakdown {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  totalAmount: number;
  transactionCount: number;
  percentage: number;
}

