ALTER TABLE public.ai_downloads
  ADD COLUMN country text NOT NULL DEFAULT 'unknown',
  ADD COLUMN device text NOT NULL DEFAULT 'computer';

ALTER TABLE public.ai_downloads
  ADD CONSTRAINT ai_downloads_country_check
    CHECK (country = 'unknown' OR country ~ '^[A-Z]{2}$'),
  ADD CONSTRAINT ai_downloads_device_check
    CHECK (device IN ('phone', 'computer'));

COMMENT ON COLUMN public.ai_downloads.country IS
  'Two-letter uppercase country code derived only from request headers, or unknown. No IP address is stored.';
COMMENT ON COLUMN public.ai_downloads.device IS
  'Coarse device type supplied by the browser: phone or computer. No user agent is stored.';

-- Replace the old signature in the same transaction. The new default keeps
-- existing two-argument callers working during and after deployment.
DROP FUNCTION public.record_ai_download(text, text);

CREATE FUNCTION public.record_ai_download(
  p_file text,
  p_source text,
  p_device text DEFAULT 'computer'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  request_headers jsonb := '{}'::jsonb;
  request_country text;
BEGIN
  IF p_file IS NULL OR p_file NOT IN ('free-guide-pdf', 'free-guide-prompts') THEN
    RAISE EXCEPTION 'invalid file' USING ERRCODE = '22023';
  END IF;
  IF p_source IS NULL OR p_source NOT IN ('x', 'instagram') THEN
    RAISE EXCEPTION 'invalid source' USING ERRCODE = '22023';
  END IF;
  IF p_device IS NULL OR p_device NOT IN ('phone', 'computer') THEN
    RAISE EXCEPTION 'invalid device' USING ERRCODE = '22023';
  END IF;

  -- Country comes only from hosting request headers. The browser cannot send
  -- it as an argument. Missing or malformed headers simply produce unknown.
  BEGIN
    request_headers := COALESCE(
      NULLIF(current_setting('request.headers', true), ''),
      '{}'
    )::jsonb;
  EXCEPTION WHEN OTHERS THEN
    request_headers := '{}'::jsonb;
  END;

  request_country := upper(COALESCE(
    request_headers->>'cf-ipcountry',
    request_headers->>'x-vercel-ip-country',
    request_headers->>'x-country-code',
    'unknown'
  ));
  IF request_country !~ '^[A-Z]{2}$' THEN
    request_country := 'unknown';
  END IF;

  -- Rough guard against abuse, so counts are approximate. The visitor is
  -- anonymous and nothing identifies them, so an identical event (same file,
  -- platform and device) within one second is ignored whoever sent it. The
  -- lock makes simultaneous identical calls take turns.
  PERFORM pg_advisory_xact_lock(
    hashtext('ai_download:' || p_file || ':' || p_source || ':' || p_device)
  );

  IF EXISTS (
    SELECT 1 FROM public.ai_downloads
    WHERE file_key = p_file
      AND source = p_source
      AND device = p_device
      AND created_at > clock_timestamp() - interval '1 second'
  ) THEN
    RETURN;
  END IF;

  INSERT INTO public.ai_downloads (file_key, source, device, country, created_at)
  VALUES (p_file, p_source, p_device, request_country, clock_timestamp());
END;
$$;

CREATE OR REPLACE FUNCTION public.get_ai_download_counts()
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
    ),
    'by_country', COALESCE((
      SELECT jsonb_object_agg(country, country_count)
      FROM (
        SELECT country, count(*) AS country_count
        FROM public.ai_downloads
        GROUP BY country
      ) AS country_totals
    ), '{}'::jsonb),
    'by_device', jsonb_build_object(
      'phone', count(*) FILTER (WHERE device = 'phone'),
      'computer', count(*) FILTER (WHERE device = 'computer')
    )
  )
  FROM public.ai_downloads;
$$;

REVOKE ALL ON FUNCTION public.record_ai_download(text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_ai_download_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_ai_download(text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_ai_download_counts() TO anon, authenticated, service_role;