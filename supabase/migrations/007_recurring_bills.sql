CREATE TABLE IF NOT EXISTS public.recurring_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  amount BIGINT NOT NULL CHECK (amount > 0),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  due_day SMALLINT NOT NULL CHECK (due_day BETWEEN 1 AND 31),
  paid_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  scope TEXT NOT NULL DEFAULT 'shared' CHECK (scope IN ('shared', 'personal')),
  wallet_name TEXT,
  last_paid_month TEXT CHECK (last_paid_month IS NULL OR last_paid_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recurring_bills_couple
  ON public.recurring_bills(couple_id, created_at DESC);

ALTER TABLE public.recurring_bills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "recurring_bills_select_member" ON public.recurring_bills;
CREATE POLICY "recurring_bills_select_member"
  ON public.recurring_bills FOR SELECT TO authenticated
  USING (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "recurring_bills_insert_member" ON public.recurring_bills;
CREATE POLICY "recurring_bills_insert_member"
  ON public.recurring_bills FOR INSERT TO authenticated
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND created_by = auth.uid()
    AND public.is_user_in_couple(couple_id, paid_by)
  );

DROP POLICY IF EXISTS "recurring_bills_update_member" ON public.recurring_bills;
CREATE POLICY "recurring_bills_update_member"
  ON public.recurring_bills FOR UPDATE TO authenticated
  USING (public.is_active_couple_member(couple_id))
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND public.is_user_in_couple(couple_id, paid_by)
  );

DROP POLICY IF EXISTS "recurring_bills_delete_member" ON public.recurring_bills;
CREATE POLICY "recurring_bills_delete_member"
  ON public.recurring_bills FOR DELETE TO authenticated
  USING (public.is_active_couple_member(couple_id));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.recurring_bills TO authenticated;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.recurring_bills;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END;
$$;
