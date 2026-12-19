import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...args: unknown[]) => rpc(...args) } }));

import { getAiDownloadCounts, getAiDownloadDevice, recordAiDownload } from './ai-downloads';

describe('recordAiDownload', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    /* Each test starts well past the previous one, so the in-memory limit is clear. */
    vi.setSystemTime(new Date(Date.now() + 10 * 60_000));
    window.localStorage.clear();
    rpc.mockReset();
    rpc.mockResolvedValue({ data: null, error: null });
  });
  afterEach(() => vi.useRealTimers());

  it('counts one download per file per 60 seconds in a browser', () => {
    recordAiDownload('free-guide-pdf', 'x');
    recordAiDownload('free-guide-pdf', 'x');
    recordAiDownload('free-guide-pdf', 'instagram');
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('record_ai_download', {
      p_file: 'free-guide-pdf',
      p_source: 'x',
      p_device: 'computer',
    });

    recordAiDownload('free-guide-prompts', 'x');
    expect(rpc).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(59_000);
    recordAiDownload('free-guide-pdf', 'x');
    expect(rpc).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(1_000);
    recordAiDownload('free-guide-pdf', 'instagram');
    expect(rpc).toHaveBeenCalledTimes(3);
    expect(rpc).toHaveBeenLastCalledWith('record_ai_download', {
      p_file: 'free-guide-pdf',
      p_source: 'instagram',
      p_device: 'computer',
    });
  });

  it('sends phone for a narrow viewport without reading the user agent', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 });
    expect(getAiDownloadDevice()).toBe('phone');
    recordAiDownload('free-guide-pdf', 'instagram');
    expect(rpc).toHaveBeenCalledWith('record_ai_download', {
      p_file: 'free-guide-pdf',
      p_source: 'instagram',
      p_device: 'phone',
    });

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1440 });
    expect(getAiDownloadDevice()).toBe('computer');
  });

  it('never throws when the call fails or storage is blocked', () => {
    rpc.mockRejectedValue(new Error('offline'));
    expect(() => recordAiDownload('free-guide-pdf', 'x')).not.toThrow();

    vi.advanceTimersByTime(61_000);
    rpc.mockImplementation(() => {
      throw new Error('boom');
    });
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => recordAiDownload('free-guide-pdf', 'x')).not.toThrow();
    getItem.mockRestore();
  });
});

describe('getAiDownloadCounts', () => {
  beforeEach(() => {
    rpc.mockReset();
  });

  it('returns aggregate file, platform, country and device totals', async () => {
    rpc.mockResolvedValue({
      data: {
        total: 4,
        by_file: { 'free-guide-pdf': 3, 'free-guide-prompts': 1 },
        by_source: { x: 2, instagram: 2 },
        by_country: { NG: 3, unknown: 1 },
        by_device: { phone: 3, computer: 1 },
      },
      error: null,
    });

    await expect(getAiDownloadCounts()).resolves.toEqual({
      total: 4,
      byFile: { 'free-guide-pdf': 3, 'free-guide-prompts': 1 },
      bySource: { x: 2, instagram: 2 },
      byCountry: { NG: 3, unknown: 1 },
      byDevice: { phone: 3, computer: 1 },
    });
  });

  it('returns null when aggregate counting is unavailable', async () => {
    rpc.mockResolvedValue({ data: null, error: new Error('offline') });
    await expect(getAiDownloadCounts()).resolves.toBeNull();
  });
});
