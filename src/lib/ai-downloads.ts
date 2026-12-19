import { supabase } from '@/integrations/supabase/client';
import type { AiSource } from '@/data/ai';

/* Anonymous download counting for the free guide on /ai.

   Only the file key, chosen platform, coarse device type and a timestamp are
   sent or stored. Country is derived from request headers by the database,
   never supplied by the browser. No IP address, user agent, pasted link or
   other personal data is sent or kept.

   This is a rough guard and the counts are approximate. Each browser counts
   one download per file per 60 seconds here, and the database function also
   ignores an identical event within one second. Neither stops a determined
   person, and clearing storage resets the browser limit. */

export type AiDownloadFile = 'free-guide-pdf' | 'free-guide-prompts';
export type AiDownloadDevice = 'phone' | 'computer';

export interface AiDownloadCounts {
  total: number;
  byFile: Record<AiDownloadFile, number>;
  bySource: Record<AiSource, number>;
  byCountry: Record<string, number>;
  byDevice: Record<AiDownloadDevice, number>;
}

export const AI_DOWNLOAD_THROTTLE_KEY = 'amoo_ai_download_last';
export const AI_DOWNLOAD_THROTTLE_MS = 60_000;

/* Kept in memory too, so the limit still holds when storage is unavailable. */
const lastCounted: Partial<Record<AiDownloadFile, number>> = {};

function readLastCounted(file: AiDownloadFile): number {
  let stored = 0;
  try {
    const raw = window.localStorage.getItem(AI_DOWNLOAD_THROTTLE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed[file] === 'number') stored = parsed[file];
  } catch {
    /* ignore: the in-memory value is used */
  }
  return Math.max(stored, lastCounted[file] ?? 0);
}

function writeLastCounted(file: AiDownloadFile, time: number): void {
  lastCounted[file] = time;
  try {
    const raw = window.localStorage.getItem(AI_DOWNLOAD_THROTTLE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    window.localStorage.setItem(
      AI_DOWNLOAD_THROTTLE_KEY,
      JSON.stringify({ ...(parsed && typeof parsed === 'object' ? parsed : {}), [file]: time }),
    );
  } catch {
    /* ignore: the in-memory value carries the limit for this visit */
  }
}

/* A coarse viewport classification only. No user agent is read or sent. */
export function getAiDownloadDevice(): AiDownloadDevice {
  try {
    return window.innerWidth < 768 ? 'phone' : 'computer';
  } catch {
    return 'computer';
  }
}

/* Fire and forget. It never throws, never returns a promise to wait on and
   never shows anything to the visitor, so the download itself is not blocked
   or delayed when the call fails or the network is offline. */
export function recordAiDownload(file: AiDownloadFile, source: AiSource): void {
  try {
    const now = Date.now();
    const last = readLastCounted(file);
    if (now >= last && now - last < AI_DOWNLOAD_THROTTLE_MS) return;
    writeLastCounted(file, now);
    void Promise.resolve(
      supabase.rpc('record_ai_download', {
        p_file: file,
        p_source: source,
        p_device: getAiDownloadDevice(),
      }),
    ).then(
      () => undefined,
      () => undefined,
    );
  } catch {
    /* ignore: counting must never get in the way of the download */
  }
}

const toCount = (value: unknown): number => (typeof value === 'number' && value >= 0 ? value : 0);

const toCountryCounts = (value: unknown): Record<string, number> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([country]) => country === 'unknown' || /^[A-Z]{2}$/.test(country))
      .map(([country, count]) => [country, toCount(count)]),
  );
};

/* Totals only. Not shown anywhere on the page yet. Returns null on failure. */
export async function getAiDownloadCounts(): Promise<AiDownloadCounts | null> {
  try {
    const { data, error } = await supabase.rpc('get_ai_download_counts');
    if (error || !data || typeof data !== 'object') return null;
    const counts = data as Record<string, any>;
    return {
      total: toCount(counts.total),
      byFile: {
        'free-guide-pdf': toCount(counts.by_file?.['free-guide-pdf']),
        'free-guide-prompts': toCount(counts.by_file?.['free-guide-prompts']),
      },
      bySource: {
        x: toCount(counts.by_source?.x),
        instagram: toCount(counts.by_source?.instagram),
      },
      byCountry: toCountryCounts(counts.by_country),
      byDevice: {
        phone: toCount(counts.by_device?.phone),
        computer: toCount(counts.by_device?.computer),
      },
    };
  } catch {
    return null;
  }
}
