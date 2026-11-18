-- ============================================================================
-- Melodi – Couple Finance Tracker
-- Migration 001: Core Database Schema, Constraints, Indexes & Default Seed Data
-- Currency: Indonesian Rupiah (IDR) stored strictly as BIGINT
-- ============================================================================

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- Linked 1:1 with Supabase auth.users
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  avatar_color TEXT NOT NULL DEFAULT '#B9A3FF',
  avatar_emoji TEXT NOT NULL DEFAULT '✨',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ----------------------------------------------------------------------------
-- 2. COUPLES TABLE
-- Represents a shared financial workspace for up to two partners
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2 AND char_length(name) <= 80),
  currency TEXT NOT NULL DEFAULT 'IDR',
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  anniversary_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_couples_created_by ON public.couples(created_by);

-- ----------------------------------------------------------------------------
-- 3. COUPLE_MEMBERS TABLE
-- Connects profiles to a couple workspace.
-- Business Rules Enforced:
--   * One user can only belong to ONE active couple workspace in the MVP
--     (enforced via partial unique index idx_couple_members_one_active_per_user)
--   * Maximum TWO active members per workspace
--     (enforced via trigger trg_enforce_max_two_couple_members)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.couple_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'partner' CHECK (role IN ('owner', 'partner')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  left_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (couple_id, user_id)
);

-- Enforce: one user can only belong to one active couple workspace at a time
CREATE UNIQUE INDEX IF NOT EXISTS idx_couple_members_one_active_per_user
  ON public.couple_members(user_id)
  WHERE (is_active = TRUE);

CREATE INDEX IF NOT EXISTS idx_couple_members_couple_active
  ON public.couple_members(couple_id, is_active);

-- Trigger to enforce maximum 2 active members per couple workspace
CREATE OR REPLACE FUNCTION public.enforce_max_two_couple_members()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  active_count INTEGER;
BEGIN
  IF NEW.is_active = TRUE THEN
    SELECT COUNT(*) INTO active_count
    FROM public.couple_members
    WHERE couple_id = NEW.couple_id
      AND is_active = TRUE
      AND id IS DISTINCT FROM NEW.id;

    IF active_count >= 2 THEN
      RAISE EXCEPTION 'Couple workspace already has the maximum of 2 active members.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_max_two_couple_members ON public.couple_members;
CREATE TRIGGER trg_enforce_max_two_couple_members
  BEFORE INSERT OR UPDATE ON public.couple_members
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_max_two_couple_members();

-- ----------------------------------------------------------------------------
-- 4. CATEGORIES TABLE
-- Supports system-wide default categories (couple_id IS NULL) and custom couple categories
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID REFERENCES public.couples(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 1 AND char_length(name) <= 50),
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  icon TEXT NOT NULL DEFAULT 'Wallet',
  color TEXT NOT NULL DEFAULT '#B9A3FF',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_type ON public.categories(type);
CREATE INDEX IF NOT EXISTS idx_categories_couple_id ON public.categories(couple_id);

-- ----------------------------------------------------------------------------
-- 5. TRANSACTIONS TABLE
-- Stores all shared couple income and expenses.
-- Amount is stored strictly as BIGINT in IDR (e.g., 1500000 for Rp1.500.000).
-- Distinguishes between:
--   * created_by: the partner who logged the record
--   * paid_by: the partner who actually paid the expense or received the income
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  paid_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  scope TEXT NOT NULL DEFAULT 'shared' CHECK (scope IN ('shared', 'personal')),
  amount BIGINT NOT NULL CHECK (amount > 0),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 300),
  occurred_on DATE NOT NULL DEFAULT CURRENT_DATE,
  wallet_name TEXT,
  reactions JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_couple_occurred
  ON public.transactions(couple_id, occurred_on DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_couple_type
  ON public.transactions(couple_id, type);
CREATE INDEX IF NOT EXISTS idx_transactions_paid_by
  ON public.transactions(couple_id, paid_by);
CREATE INDEX IF NOT EXISTS idx_transactions_category
  ON public.transactions(couple_id, category_id);

-- Trigger to validate that both created_by and paid_by are active members of couple_id
CREATE OR REPLACE FUNCTION public.validate_transaction_couple_membership()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.couple_members
    WHERE couple_id = NEW.couple_id
      AND user_id = NEW.created_by
      AND is_active = TRUE
  ) THEN
    RAISE EXCEPTION 'created_by user is not an active member of this couple workspace.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.couple_members
    WHERE couple_id = NEW.couple_id
      AND user_id = NEW.paid_by
      AND is_active = TRUE
  ) THEN
    RAISE EXCEPTION 'paid_by user does not belong to this couple workspace.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_transaction_couple_membership ON public.transactions;
CREATE TRIGGER trg_validate_transaction_couple_membership
  BEFORE INSERT OR UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_transaction_couple_membership();

-- ----------------------------------------------------------------------------
-- 6. BUDGETS TABLE
-- Supports monthly overall budget (category_id IS NULL) and category-specific budgets
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL CHECK (month_year ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  amount_limit BIGINT NOT NULL CHECK (amount_limit > 0),
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure at most one overall budget per couple per month_year
CREATE UNIQUE INDEX IF NOT EXISTS idx_budgets_overall_unique
  ON public.budgets(couple_id, month_year)
  WHERE (category_id IS NULL);

-- Ensure at most one category budget per couple per month_year + category
CREATE UNIQUE INDEX IF NOT EXISTS idx_budgets_category_unique
  ON public.budgets(couple_id, month_year, category_id)
  WHERE (category_id IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_budgets_couple_month
  ON public.budgets(couple_id, month_year);

-- ----------------------------------------------------------------------------
-- 7. SAVINGS_GOALS TABLE
-- Shared couple savings goals with BIGINT target and current amounts in IDR
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2 AND char_length(name) <= 80),
  target_amount BIGINT NOT NULL CHECK (target_amount > 0),
  current_amount BIGINT NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
  target_date DATE,
  icon TEXT NOT NULL DEFAULT 'Sparkles',
  color TEXT NOT NULL DEFAULT '#B9A3FF',
  notes TEXT DEFAULT '',
  contributions JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_savings_goals_couple
  ON public.savings_goals(couple_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 8. INVITATIONS TABLE
-- Secure, expiring invitation codes & links to join a couple workspace
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE CHECK (char_length(code) >= 6 AND char_length(code) <= 24),
  invited_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  invited_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
  used_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invitations_code ON public.invitations(code);
CREATE INDEX IF NOT EXISTS idx_invitations_couple_status ON public.invitations(couple_id, status);

-- ----------------------------------------------------------------------------
-- UPDATED_AT AUTOMATIC TIMESTAMP TRIGGER
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles',
    'couples',
    'couple_members',
    'categories',
    'transactions',
    'budgets',
    'savings_goals',
    'invitations'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- ----------------------------------------------------------------------------
-- AUTOMATIC PROFILE CREATION ON AUTH.USERS SIGNUP
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_color, avatar_emoji)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
      split_part(COALESCE(NEW.email, 'Partner'), '@', 1)
    ),
    COALESCE(NEW.raw_user_meta_data->>'avatar_color', '#B9A3FF'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_emoji', '✨')
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- ----------------------------------------------------------------------------
-- SEED DEFAULT CATEGORIES (10 Expense + 6 Income)
-- Fixed deterministic UUIDs so migrations are idempotent
-- ----------------------------------------------------------------------------
INSERT INTO public.categories (id, couple_id, name, type, icon, color, is_default)
VALUES
  -- Default Expense Categories (10)
  ('10000000-0000-0000-0000-000000000001', NULL, 'Food & Drinks',   'expense', 'Utensils',      '#FFB6C8', TRUE),
  ('10000000-0000-0000-0000-000000000002', NULL, 'Transportation',  'expense', 'Car',           '#B9A3FF', TRUE),
  ('10000000-0000-0000-0000-000000000003', NULL, 'Shopping',        'expense', 'ShoppingBag',   '#FF9EBB', TRUE),
  ('10000000-0000-0000-0000-000000000004', NULL, 'Entertainment',   'expense', 'Gamepad2',      '#A594F9', TRUE),
  ('10000000-0000-0000-0000-000000000005', NULL, 'Bills',           'expense', 'Receipt',       '#FFD166', TRUE),
  ('10000000-0000-0000-0000-000000000006', NULL, 'Health',          'expense', 'HeartPulse',    '#B8E8D0', TRUE),
  ('10000000-0000-0000-0000-000000000007', NULL, 'Personal Care',   'expense', 'Sparkles',      '#F4A261', TRUE),
  ('10000000-0000-0000-0000-000000000008', NULL, 'Education',       'expense', 'GraduationCap', '#8ECAE6', TRUE),
  ('10000000-0000-0000-0000-000000000009', NULL, 'Travel',          'expense', 'Plane',         '#90BE6D', TRUE),
  ('10000000-0000-0000-0000-000000000010', NULL, 'Other',           'expense', 'MoreHorizontal','#C4B5FD', TRUE),

  -- Default Income Categories (6)
  ('20000000-0000-0000-0000-000000000001', NULL, 'Salary',          'income',  'Briefcase',     '#B8E8D0', TRUE),
  ('20000000-0000-0000-0000-000000000002', NULL, 'Bonus',           'income',  'Trophy',        '#B9A3FF', TRUE),
  ('20000000-0000-0000-0000-000000000003', NULL, 'Business',        'income',  'Store',         '#6ECF9E', TRUE),
  ('20000000-0000-0000-0000-000000000004', NULL, 'Gift',            'income',  'Gift',          '#FFB6C8', TRUE),
  ('20000000-0000-0000-0000-000000000005', NULL, 'Freelance',       'income',  'Laptop',        '#8ECAE6', TRUE),
  ('20000000-0000-0000-0000-000000000006', NULL, 'Other',           'income',  'Coins',         '#FFD166', TRUE)
ON CONFLICT (id) DO NOTHING;

