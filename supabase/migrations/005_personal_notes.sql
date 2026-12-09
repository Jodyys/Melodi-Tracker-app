-- ============================================================================
-- Melodi – Couple Finance Companion
-- Migration 005: Private personal notes & appointment alarms (owner-only RLS)
-- Run this once in the Supabase SQL Editor.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.personal_notes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id  TEXT NOT NULL,
  alarm_id   INTEGER NOT NULL,
  title      TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  body       TEXT NOT NULL DEFAULT '' CHECK (char_length(body) <= 5000),
  remind_at  TIMESTAMPTZ,
  done       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_id)
);

CREATE INDEX IF NOT EXISTS idx_personal_notes_user_created
  ON public.personal_notes(user_id, created_at DESC);

ALTER TABLE public.personal_notes ENABLE ROW LEVEL SECURITY;

-- Only the owner can ever see or touch their notes (partner can NOT read them).
DROP POLICY IF EXISTS "personal_notes_select_own" ON public.personal_notes;
CREATE POLICY "personal_notes_select_own"
  ON public.personal_notes FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "personal_notes_insert_own" ON public.personal_notes;
CREATE POLICY "personal_notes_insert_own"
  ON public.personal_notes FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "personal_notes_update_own" ON public.personal_notes;
CREATE POLICY "personal_notes_update_own"
  ON public.personal_notes FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "personal_notes_delete_own" ON public.personal_notes;
CREATE POLICY "personal_notes_delete_own"
  ON public.personal_notes FOR DELETE TO authenticated
  USING (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_notes TO authenticated;
