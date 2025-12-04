-- Add brand_color to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS brand_color text DEFAULT '#4f46e5'; -- Default to Indigo-600

-- Ensure avatar_url is text (already exists, but good to verify usage)
-- We will treat avatar_url as the Brand Logo for the MVP
