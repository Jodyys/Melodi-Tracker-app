-- ============================================================================
-- Melodi – Couple Finance Tracker
-- Migration 002: Row Level Security (RLS), Security Functions & Realtime Setup
-- ============================================================================

-- Enable Row Level Security on all 8 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couple_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- SECURITY DEFINER HELPER FUNCTIONS (Prevent RLS infinite recursion)
-- ----------------------------------------------------------------------------

-- Returns TRUE if the currently authenticated user is an active member of target_couple_id
CREATE OR REPLACE FUNCTION public.is_active_couple_member(target_couple_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.couple_members
    WHERE couple_id = target_couple_id
      AND user_id = auth.uid()
      AND is_active = TRUE
  );
$$;

-- Returns TRUE if target_user_id is an active member of target_couple_id
CREATE OR REPLACE FUNCTION public.is_user_in_couple(target_couple_id UUID, target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.couple_members
    WHERE couple_id = target_couple_id
      AND user_id = target_user_id
      AND is_active = TRUE
  );
$$;

-- Returns the active couple_id of the currently authenticated user (or NULL)
CREATE OR REPLACE FUNCTION public.current_user_couple_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT couple_id
  FROM public.couple_members
  WHERE user_id = auth.uid()
    AND is_active = TRUE
  LIMIT 1;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES RLS POLICIES
-- Authenticated users can read their own profile OR their active partner's profile.
-- Users can only insert/update their own profile.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_self_or_partner" ON public.profiles;
CREATE POLICY "profiles_select_self_or_partner"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.couple_members cm_self
      JOIN public.couple_members cm_partner
        ON cm_self.couple_id = cm_partner.couple_id
      WHERE cm_self.user_id = auth.uid()
        AND cm_self.is_active = TRUE
        AND cm_partner.user_id = public.profiles.id
        AND cm_partner.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "profiles_insert_self" ON public.profiles;
CREATE POLICY "profiles_insert_self"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- ----------------------------------------------------------------------------
-- 2. COUPLES RLS POLICIES
-- Only active couple members can read or update their couple workspace.
-- Authenticated users can create a couple workspace only as themselves (created_by = auth.uid()).
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "couples_select_member" ON public.couples;
CREATE POLICY "couples_select_member"
  ON public.couples
  FOR SELECT
  TO authenticated
  USING (
    public.is_active_couple_member(id)
    OR created_by = auth.uid()
  );

DROP POLICY IF EXISTS "couples_insert_authenticated" ON public.couples;
CREATE POLICY "couples_insert_authenticated"
  ON public.couples
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "couples_update_member" ON public.couples;
CREATE POLICY "couples_update_member"
  ON public.couples
  FOR UPDATE
  TO authenticated
  USING (public.is_active_couple_member(id))
  WITH CHECK (public.is_active_couple_member(id));

-- ----------------------------------------------------------------------------
-- 3. COUPLE_MEMBERS RLS POLICIES
-- Active members of a couple can view memberships in that couple.
-- Membership creation/joining/leaving is also governed by secure RPCs + RLS checks.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "couple_members_select" ON public.couple_members;
CREATE POLICY "couple_members_select"
  ON public.couple_members
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_active_couple_member(couple_id)
  );

DROP POLICY IF EXISTS "couple_members_insert_self" ON public.couple_members;
CREATE POLICY "couple_members_insert_self"
  ON public.couple_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND (
      -- Creator of the couple adding themselves as owner
      EXISTS (
        SELECT 1 FROM public.couples c
        WHERE c.id = couple_id AND c.created_by = auth.uid()
      )
      -- Or invited partner joining with a valid pending invitation
      OR EXISTS (
        SELECT 1 FROM public.invitations inv
        WHERE inv.couple_id = couple_members.couple_id
          AND inv.status = 'pending'
          AND inv.expires_at > NOW()
      )
    )
  );

DROP POLICY IF EXISTS "couple_members_update_self" ON public.couple_members;
CREATE POLICY "couple_members_update_self"
  ON public.couple_members
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 4. CATEGORIES RLS POLICIES
-- Authenticated users can read default categories (couple_id IS NULL)
-- and custom categories belonging to their couple workspace.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "categories_select_default_or_couple" ON public.categories;
CREATE POLICY "categories_select_default_or_couple"
  ON public.categories
  FOR SELECT
  TO authenticated
  USING (
    is_default = TRUE
    OR couple_id IS NULL
    OR public.is_active_couple_member(couple_id)
  );

DROP POLICY IF EXISTS "categories_insert_couple" ON public.categories;
CREATE POLICY "categories_insert_couple"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (
    couple_id IS NOT NULL
    AND is_default = FALSE
    AND public.is_active_couple_member(couple_id)
  );

DROP POLICY IF EXISTS "categories_update_couple" ON public.categories;
CREATE POLICY "categories_update_couple"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (
    couple_id IS NOT NULL
    AND is_default = FALSE
    AND public.is_active_couple_member(couple_id)
  )
  WITH CHECK (
    couple_id IS NOT NULL
    AND is_default = FALSE
    AND public.is_active_couple_member(couple_id)
  );

DROP POLICY IF EXISTS "categories_delete_couple" ON public.categories;
CREATE POLICY "categories_delete_couple"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (
    couple_id IS NOT NULL
    AND is_default = FALSE
    AND public.is_active_couple_member(couple_id)
  );

-- ----------------------------------------------------------------------------
-- 5. TRANSACTIONS RLS POLICIES
-- Strictly enforce:
--   * Only active couple members can read shared transactions.
--   * Only active couple members can create transactions.
--   * Prevent impersonation: created_by MUST equal auth.uid() on INSERT.
--   * Validate that paid_by belongs to the same active couple workspace.
--   * Only active couple members can update or delete transactions in their couple.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "transactions_select_couple_member" ON public.transactions;
CREATE POLICY "transactions_select_couple_member"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "transactions_insert_couple_member" ON public.transactions;
CREATE POLICY "transactions_insert_couple_member"
  ON public.transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND created_by = auth.uid()
    AND public.is_user_in_couple(couple_id, paid_by)
  );

DROP POLICY IF EXISTS "transactions_update_couple_member" ON public.transactions;
CREATE POLICY "transactions_update_couple_member"
  ON public.transactions
  FOR UPDATE
  TO authenticated
  USING (public.is_active_couple_member(couple_id))
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND public.is_user_in_couple(couple_id, paid_by)
    AND public.is_user_in_couple(couple_id, created_by)
  );

DROP POLICY IF EXISTS "transactions_delete_couple_member" ON public.transactions;
CREATE POLICY "transactions_delete_couple_member"
  ON public.transactions
  FOR DELETE
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

-- ----------------------------------------------------------------------------
-- 6. BUDGETS RLS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "budgets_select_couple_member" ON public.budgets;
CREATE POLICY "budgets_select_couple_member"
  ON public.budgets
  FOR SELECT
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "budgets_insert_couple_member" ON public.budgets;
CREATE POLICY "budgets_insert_couple_member"
  ON public.budgets
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND created_by = auth.uid()
  );

DROP POLICY IF EXISTS "budgets_update_couple_member" ON public.budgets;
CREATE POLICY "budgets_update_couple_member"
  ON public.budgets
  FOR UPDATE
  TO authenticated
  USING (public.is_active_couple_member(couple_id))
  WITH CHECK (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "budgets_delete_couple_member" ON public.budgets;
CREATE POLICY "budgets_delete_couple_member"
  ON public.budgets
  FOR DELETE
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

-- ----------------------------------------------------------------------------
-- 7. SAVINGS_GOALS RLS POLICIES
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "savings_goals_select_couple_member" ON public.savings_goals;
CREATE POLICY "savings_goals_select_couple_member"
  ON public.savings_goals
  FOR SELECT
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "savings_goals_insert_couple_member" ON public.savings_goals;
CREATE POLICY "savings_goals_insert_couple_member"
  ON public.savings_goals
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND created_by = auth.uid()
  );

DROP POLICY IF EXISTS "savings_goals_update_couple_member" ON public.savings_goals;
CREATE POLICY "savings_goals_update_couple_member"
  ON public.savings_goals
  FOR UPDATE
  TO authenticated
  USING (public.is_active_couple_member(couple_id))
  WITH CHECK (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "savings_goals_delete_couple_member" ON public.savings_goals;
CREATE POLICY "savings_goals_delete_couple_member"
  ON public.savings_goals
  FOR DELETE
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

-- ----------------------------------------------------------------------------
-- 8. INVITATIONS RLS POLICIES
-- Only active couple members can view/create/revoke invitations for their couple.
-- Joining via code uses the atomic `join_couple_by_code` SECURITY DEFINER function
-- so raw invitation rows cannot be enumerated by outsiders.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "invitations_select_couple_member" ON public.invitations;
CREATE POLICY "invitations_select_couple_member"
  ON public.invitations
  FOR SELECT
  TO authenticated
  USING (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "invitations_insert_couple_member" ON public.invitations;
CREATE POLICY "invitations_insert_couple_member"
  ON public.invitations
  FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND invited_by = auth.uid()
  );

DROP POLICY IF EXISTS "invitations_update_couple_member" ON public.invitations;
CREATE POLICY "invitations_update_couple_member"
  ON public.invitations
  FOR UPDATE
  TO authenticated
  USING (public.is_active_couple_member(couple_id))
  WITH CHECK (public.is_active_couple_member(couple_id));

-- ============================================================================
-- SECURE ATOMIC RPC FUNCTIONS FOR WORKSPACE & INVITATION OPERATIONS
-- ============================================================================

-- 1. Create a new couple workspace and enroll the creator as 'owner'
CREATE OR REPLACE FUNCTION public.create_couple_workspace(
  workspace_name TEXT,
  anniversary DATE DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_existing_couple UUID;
  v_new_couple_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to create a couple workspace.';
  END IF;

  -- Check if user already belongs to an active couple workspace
  SELECT couple_id INTO v_existing_couple
  FROM public.couple_members
  WHERE user_id = v_user_id AND is_active = TRUE
  LIMIT 1;

  IF v_existing_couple IS NOT NULL THEN
    RAISE EXCEPTION 'You already belong to an active couple workspace.';
  END IF;

  INSERT INTO public.couples (name, created_by, anniversary_date)
  VALUES (trim(workspace_name), v_user_id, anniversary)
  RETURNING id INTO v_new_couple_id;

  INSERT INTO public.couple_members (couple_id, user_id, role, is_active)
  VALUES (v_new_couple_id, v_user_id, 'owner', TRUE);

  RETURN v_new_couple_id;
END;
$$;

-- 2. Preview an invitation code safely (returns couple name & inviter name without exposing financial data)
CREATE OR REPLACE FUNCTION public.preview_invitation_code(invite_code TEXT)
RETURNS TABLE (
  invitation_id UUID,
  couple_id UUID,
  couple_name TEXT,
  inviter_name TEXT,
  expires_at TIMESTAMPTZ,
  status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  RETURN QUERY
  SELECT
    i.id AS invitation_id,
    c.id AS couple_id,
    c.name AS couple_name,
    p.full_name AS inviter_name,
    i.expires_at,
    CASE
      WHEN i.status = 'pending' AND i.expires_at <= NOW() THEN 'expired'
      ELSE i.status
    END AS status
  FROM public.invitations i
  JOIN public.couples c ON c.id = i.couple_id
  JOIN public.profiles p ON p.id = i.invited_by
  WHERE upper(trim(i.code)) = upper(trim(invite_code))
  LIMIT 1;
END;
$$;

-- 3. Join a couple workspace using an invitation code (atomic, validates expiry & max 2 members)
CREATE OR REPLACE FUNCTION public.join_couple_by_code(invite_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_invitation RECORD;
  v_active_count INTEGER;
  v_existing_couple UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to join a couple workspace.';
  END IF;

  -- Check if user is already in an active workspace
  SELECT couple_id INTO v_existing_couple
  FROM public.couple_members
  WHERE user_id = v_user_id AND is_active = TRUE
  LIMIT 1;

  IF v_existing_couple IS NOT NULL THEN
    RAISE EXCEPTION 'You are already connected to an active couple workspace.';
  END IF;

  -- Lock the invitation row for atomic acceptance
  SELECT * INTO v_invitation
  FROM public.invitations
  WHERE upper(trim(code)) = upper(trim(invite_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid invitation code. Please double-check with your partner.';
  END IF;

  IF v_invitation.status <> 'pending' THEN
    RAISE EXCEPTION 'This invitation code has already been %.', v_invitation.status;
  END IF;

  IF v_invitation.expires_at <= NOW() THEN
    UPDATE public.invitations SET status = 'expired' WHERE id = v_invitation.id;
    RAISE EXCEPTION 'This invitation code has expired. Ask your partner to generate a new code.';
  END IF;

  IF v_invitation.invited_by = v_user_id THEN
    RAISE EXCEPTION 'You cannot accept your own invitation code.';
  END IF;

  -- Verify active member count < 2
  SELECT COUNT(*) INTO v_active_count
  FROM public.couple_members
  WHERE couple_id = v_invitation.couple_id AND is_active = TRUE;

  IF v_active_count >= 2 THEN
    RAISE EXCEPTION 'This couple workspace already has 2 active members.';
  END IF;

  -- Upsert membership (supports re-joining if the same user previously left this workspace)
  INSERT INTO public.couple_members (couple_id, user_id, role, is_active, joined_at, left_at)
  VALUES (v_invitation.couple_id, v_user_id, 'partner', TRUE, NOW(), NULL)
  ON CONFLICT (couple_id, user_id)
  DO UPDATE SET
    is_active = TRUE,
    joined_at = NOW(),
    left_at = NULL,
    updated_at = NOW();

  -- Mark invitation as accepted
  UPDATE public.invitations
  SET status = 'accepted',
      used_by = v_user_id,
      updated_at = NOW()
  WHERE id = v_invitation.id;

  RETURN v_invitation.couple_id;
END;
$$;

-- 4. Leave the active couple workspace safely
CREATE OR REPLACE FUNCTION public.leave_couple_workspace()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_couple_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT couple_id INTO v_couple_id
  FROM public.couple_members
  WHERE user_id = v_user_id AND is_active = TRUE
  LIMIT 1;

  IF v_couple_id IS NULL THEN
    RAISE EXCEPTION 'You are not currently in an active couple workspace.';
  END IF;

  UPDATE public.couple_members
  SET is_active = FALSE,
      left_at = NOW(),
      updated_at = NOW()
  WHERE couple_id = v_couple_id
    AND user_id = v_user_id
    AND is_active = TRUE;

  -- Revoke any pending invitations created by this user for this couple
  UPDATE public.invitations
  SET status = 'revoked',
      updated_at = NOW()
  WHERE couple_id = v_couple_id
    AND invited_by = v_user_id
    AND status = 'pending';

  RETURN TRUE;
END;
$$;

-- ============================================================================
-- SUPABASE REALTIME PUBLICATION CONFIGURATION
-- Enable realtime broadcasts for transactions, budgets, savings_goals,
-- couple_members, and invitations.
-- ============================================================================
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.budgets;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.savings_goals;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.couple_members;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.invitations;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END;
  END IF;
END;
$$;

