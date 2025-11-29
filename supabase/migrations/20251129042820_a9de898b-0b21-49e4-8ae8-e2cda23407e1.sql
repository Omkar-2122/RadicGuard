-- Make user_id nullable to support anonymous usage
ALTER TABLE public.text_analyses ALTER COLUMN user_id DROP NOT NULL;

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Users can view own analyses" ON public.text_analyses;
DROP POLICY IF EXISTS "Users can insert own analyses" ON public.text_analyses;

-- Create new permissive RLS policies for anonymous access
CREATE POLICY "Anyone can read analyses"
ON public.text_analyses
FOR SELECT
USING (true);

CREATE POLICY "Anyone can insert analyses"
ON public.text_analyses
FOR INSERT
WITH CHECK (true);