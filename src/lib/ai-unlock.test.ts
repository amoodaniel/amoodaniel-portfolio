import { describe, it, expect, beforeEach } from 'vitest';
import {
  AI_SOURCE_KEY,
  AI_UNLOCK_KEY,
  isInstagramPostUrl,
  isXStatusUrl,
  readSource,
  readUnlocked,
  writeSource,
  writeUnlocked,
} from './ai-unlock';

describe('isXStatusUrl', () => {
  it('accepts links to posts on x.com and twitter.com', () => {
    expect(isXStatusUrl('https://x.com/amoodaniel_/status/2133942513169789263')).toBe(true);
    expect(isXStatusUrl('https://twitter.com/someone/status/123')).toBe(true);
    expect(isXStatusUrl('http://www.x.com/a_b1/status/9?s=20')).toBe(true);
    expect(isXStatusUrl('  https://x.com/amoodaniel_/status/1  ')).toBe(true);
  });

  it('rejects anything that is not a post link', () => {
    expect(isXStatusUrl('https://x.com/amoodaniel_')).toBe(false);
    expect(isXStatusUrl('https://x.com/amoodaniel_/status/')).toBe(false);
    expect(isXStatusUrl('x.com/amoodaniel_/status/123')).toBe(false);
    expect(isXStatusUrl('https://example.com/amoodaniel_/status/123')).toBe(false);
    expect(isXStatusUrl('https://notx.com/a/status/123')).toBe(false);
    expect(isXStatusUrl('hello')).toBe(false);
  });
});

describe('isInstagramPostUrl', () => {
  it('accepts Instagram post, reel and tv links', () => {
    expect(isInstagramPostUrl('https://www.instagram.com/p/ABC_123-xyz/')).toBe(true);
    expect(isInstagramPostUrl('https://instagram.com/reel/ABC123?igsh=abc')).toBe(true);
    expect(isInstagramPostUrl('http://www.instagram.com/reels/a-b_c')).toBe(true);
    expect(isInstagramPostUrl('  https://instagram.com/tv/ABC123  ')).toBe(true);
  });

  it('rejects anything that is not an Instagram post link', () => {
    expect(isInstagramPostUrl('https://www.instagram.com/amoodaniel_/')).toBe(false);
    expect(isInstagramPostUrl('https://www.instagram.com/p/')).toBe(false);
    expect(isInstagramPostUrl('instagram.com/p/ABC123')).toBe(false);
    expect(isInstagramPostUrl('https://example.com/p/ABC123')).toBe(false);
    expect(isInstagramPostUrl('https://notinstagram.com/p/ABC123')).toBe(false);
    expect(isInstagramPostUrl('https://www.instagram.com/status/ABC123')).toBe(false);
  });
});

describe('unlock storage', () => {
  beforeEach(() => window.localStorage.clear());

  it('stores the unlock under amoo_ai_unlocked and clears it on reset', () => {
    expect(readUnlocked()).toBe(false);
    writeUnlocked(true);
    expect(window.localStorage.getItem(AI_UNLOCK_KEY)).toBe('true');
    expect(AI_UNLOCK_KEY).toBe('amoo_ai_unlocked');
    expect(readUnlocked()).toBe(true);
    writeUnlocked(false);
    expect(readUnlocked()).toBe(false);
  });

  it('remembers only a valid platform choice under amoo_ai_source', () => {
    expect(readSource()).toBe(null);
    writeSource('instagram');
    expect(window.localStorage.getItem(AI_SOURCE_KEY)).toBe('instagram');
    expect(readSource()).toBe('instagram');
    writeSource('x');
    expect(readSource()).toBe('x');
    window.localStorage.setItem(AI_SOURCE_KEY, 'somewhere-else');
    expect(readSource()).toBe(null);
  });
});
