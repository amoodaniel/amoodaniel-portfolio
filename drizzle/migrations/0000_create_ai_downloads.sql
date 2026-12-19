CREATE TABLE public.ai_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_key text NOT NULL CHECK (file_key IN ('free-guide-pdf', 'free-guide-prompts')),
  source text NOT NULL CHECK (source IN ('x', 'instagram')),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.ai_downloads IS
  'Anonymous download events for the free AI guide. Holds no personal data. Written only through record_ai_download and read only through get_ai_download_counts.';

CREATE INDEX ai_downloads_file_source_created_idx
  ON public.ai_downloads (file_key, source, created_at DESC);

-- No access for browser roles: no grants and no policies. Only the two
-- security definer functions below touch this table.
REVOKE ALL ON public.ai_downloads FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_downloads TO service_role;
ALTER TABLE public.ai_downloads ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.record_ai_download(p_file text, p_source text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_file IS NULL OR p_file NOT IN ('free-guide-pdf', 'free-guide-prompts') THEN
    RAISE EXCEPTION 'invalid file' USING ERRCODE = '22023';
  END IF;
  IF p_source IS NULL OR p_source NOT IN ('x', 'instagram') THEN
    RAISE EXCEPTION 'invalid source' USING ERRCODE = '22023';
  END IF;

  -- Rough guard against abuse, so counts are approximate. The visitor is
  -- anonymous and nothing identifies them, so an identical event (same file,
  -- same platform) within one second is ignored whoever sent it. The lock
  -- makes two simultaneous identical calls take turns.
  PERFORM pg_advisory_xact_lock(hashtext('ai_download:' || p_file || ':' || p_source));

  IF EXISTS (
    SELECT 1 FROM public.ai_downloads
    WHERE file_key = p_file
      AND source = p_source
      AND created_at > clock_timestamp() - interval '1 second'
  ) THEN
    RETURN;
  END IF;

  INSERT INTO public.ai_downloads (file_key, source, created_at)
  VALUES (p_file, p_source, clock_timestamp());
END;
$$;

CREATE FUNCTION public.get_ai_download_counts()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Aggregate numbers only. No rows or timestamps leave the table.
  SELECT jsonb_build_object(
    'total', count(*),
    'by_file', jsonb_build_object(
      'free-guide-pdf', count(*) FILTER (WHERE file_key = 'free-guide-pdf'),
      'free-guide-prompts', count(*) FILTER (WHERE file_key = 'free-guide-prompts')
    ),
    'by_source', jsonb_build_object(
      'x', count(*) FILTER (WHERE source = 'x'),
      'instagram', count(*) FILTER (WHERE source = 'instagram')
    )
  )
  FROM public.ai_downloads;
$$;

REVOKE ALL ON FUNCTION public.record_ai_download(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_ai_download_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_ai_download(text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_ai_download_counts() TO anon, authenticated, service_role;