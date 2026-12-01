ALTER TABLE public.savings_goals
  ADD COLUMN IF NOT EXISTS withdrawn_amount numeric NOT NULL DEFAULT 0
  CHECK (withdrawn_amount >= 0);
