import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...args: unknown[]) => rpc(...args) } }));

import { recordAiDownload } from './ai-downloads';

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
    expect(rpc).toHaveBeenCalledWith('record_ai_download', { p_file: 'free-guide-pdf', p_source: 'x' });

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
    });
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
