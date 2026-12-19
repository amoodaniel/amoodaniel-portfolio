import { describe, it, expect, beforeEach } from 'vitest';
import { AI_UNLOCK_KEY, isXStatusUrl, readUnlocked, writeUnlocked } from './ai-unlock';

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
});
