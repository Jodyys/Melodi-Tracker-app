CREATE TABLE IF NOT EXISTS public.dream_planner_settings (
  couple_id UUID PRIMARY KEY REFERENCES public.couples(id) ON DELETE CASCADE,
  custom_presets JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(custom_presets) = 'array'),
  preset_overrides JSONB NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(preset_overrides) = 'object'),
  hidden_preset_ids JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(hidden_preset_ids) = 'array'),
  updated_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.dream_planner_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dream_planner_settings_select_member"
  ON public.dream_planner_settings;
CREATE POLICY "dream_planner_settings_select_member"
  ON public.dream_planner_settings
  FOR SELECT TO authenticated
  USING (public.is_active_couple_member(couple_id));

DROP POLICY IF EXISTS "dream_planner_settings_insert_member"
  ON public.dream_planner_settings;
CREATE POLICY "dream_planner_settings_insert_member"
  ON public.dream_planner_settings
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND updated_by = auth.uid()
  );

DROP POLICY IF EXISTS "dream_planner_settings_update_member"
  ON public.dream_planner_settings;
CREATE POLICY "dream_planner_settings_update_member"
  ON public.dream_planner_settings
  FOR UPDATE TO authenticated
  USING (public.is_active_couple_member(couple_id))
  WITH CHECK (
    public.is_active_couple_member(couple_id)
    AND updated_by = auth.uid()
  );

GRANT SELECT, INSERT, UPDATE
  ON public.dream_planner_settings
  TO authenticated;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime
    ADD TABLE public.dream_planner_settings;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END;
$$;
