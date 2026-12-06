ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS widget_photo_url TEXT;
