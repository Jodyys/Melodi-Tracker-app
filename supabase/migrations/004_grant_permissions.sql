-- ============================================================================
-- Melodi – Couple Finance Companion
-- Migration 004: Grant Table, Sequence, and Function Privileges to Authenticated Role
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON ALL TABLES IN SCHEMA public
  TO authenticated;

GRANT SELECT
  ON public.categories
  TO anon;

GRANT USAGE, SELECT
  ON ALL SEQUENCES IN SCHEMA public
  TO authenticated;

GRANT EXECUTE
  ON ALL FUNCTIONS IN SCHEMA public
  TO authenticated;
