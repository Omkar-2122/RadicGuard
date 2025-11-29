-- Create analyses table to store text analysis results
CREATE TABLE public.text_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text_content TEXT NOT NULL,
  classification TEXT NOT NULL CHECK (classification IN ('safe', 'radical')),
  confidence_score DECIMAL(3,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  threat_level TEXT NOT NULL CHECK (threat_level IN ('low', 'medium', 'high')),
  reasoning TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Enable RLS
ALTER TABLE public.text_analyses ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert analyses (public tool)
CREATE POLICY "Anyone can insert analyses" 
  ON public.text_analyses 
  FOR INSERT 
  WITH CHECK (true);

-- Allow anyone to read analyses
CREATE POLICY "Anyone can read analyses" 
  ON public.text_analyses 
  FOR SELECT 
  USING (true);

-- Create index for faster queries
CREATE INDEX idx_text_analyses_created_at ON public.text_analyses(created_at DESC);
CREATE INDEX idx_text_analyses_threat_level ON public.text_analyses(threat_level);