-- ============================================================================
-- Melodi – Couple Finance Companion
-- Migration 003: Personal vs. Shared Financial Scope & RLS Privacy Policy
-- ============================================================================

-- 1. Add `scope` column to transactions table with default 'shared'
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'transactions'
      AND column_name = 'scope'
  ) THEN
    ALTER TABLE public.transactions
      ADD COLUMN scope TEXT NOT NULL DEFAULT 'shared'
      CHECK (scope IN ('shared', 'personal'));
  END IF;
END $$;

-- 2. Create index on transactions(couple_id, scope) for performant filtered queries
CREATE INDEX IF NOT EXISTS idx_transactions_couple_scope
  ON public.transactions(couple_id, scope);

-- 3. Update SELECT Policy on transactions to enforce private transaction isolation:
-- Partner A can see:
--  - All shared transactions in their active couple workspace
--  - Their own personal transactions (created_by = auth.uid())
-- Partner A CANNOT see Partner B's personal transactions!
DROP POLICY IF EXISTS "transactions_select_couple_member" ON public.transactions;

CREATE POLICY "transactions_select_couple_member"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (
    public.is_active_couple_member(couple_id)
    AND (
      scope = 'shared'
      OR created_by = auth.uid()
    )
  );

-- 4. Update UPDATE and DELETE Policies:
-- Personal transactions can ONLY be updated or deleted by their creator
DROP POLICY IF EXISTS "transactions_update_couple_member" ON public.transactions;

CREATE POLICY "transactions_update_couple_member"
  ON public.transactions
  FOR UPDATE
  TO authenticated
  USING (
    public.is_active_couple_member(couple_id)
    AND (
      scope = 'shared'
      OR created_by = auth.uid()
    )
  )
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND (
      scope = 'shared'
      OR created_by = auth.uid()
    )
  );

DROP POLICY IF EXISTS "transactions_delete_couple_member" ON public.transactions;

CREATE POLICY "transactions_delete_couple_member"
  ON public.transactions
  FOR DELETE
  TO authenticated
  USING (
    public.is_active_couple_member(couple_id)
    AND (
      scope = 'shared'
      OR created_by = auth.uid()
    )
  );

