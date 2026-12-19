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
  const validLinks = [
    'https://x.com/amoodaniel_/status/2133942513169789263',
    'http://www.x.com/a_b1/status/1234567890?s=20',
    'https://twitter.com/someone/status/1234567890',
    'http://www.twitter.com/user_name/status/1234567890123456789012345',
    'https://mobile.twitter.com/someone/status/1234567890',
    'https://x.com/i/status/1234567890',
    'https://x.com/i/web/status/1234567890',
    'https://x.com/amoodaniel_/status/1234567890/',
    'https://x.com/amoodaniel_/status/1234567890/photo/1',
    'https://x.com/amoodaniel_/status/1234567890/video/1/',
    'https://x.com/amoodaniel_/status/1234567890?s=20&t=abc#conversation',
    'https://x.com/amoodaniel_/status/1234567890#conversation',
    '  https://x.com/amoodaniel_/status/1234567890  ',
    'https://x.com/abcdefghijklmno/status/1234567890',
    'https://twitter.com/i/web/status/1234567890/video/1?s=20#reply',
  ];

  it.each(validLinks)('accepts a complete valid X post link: %s', (link) => {
    expect(isXStatusUrl(link)).toBe(true);
  });

  const invalidLinks = [
    'https://x.com/amoodaniel_',
    'https://x.com/home',
    'https://x.com/search?q=ai',
    'https://x.com/hashtag/ai',
    'https://x.com/amoodaniel_/status/',
    'x.com/amoodaniel_/status/1234567890',
    'https://example.com/amoodaniel_/status/1234567890',
    'https://x.com.evil.com/amoodaniel_/status/1234567890',
    'https://notx.com/amoodaniel_/status/1234567890',
    'https://x.com/amoodaniel_/status/123456789',
    'https://x.com/amoodaniel_/status/12345678901234567890123456',
    'https://x.com/abcdefghijklmnop/status/1234567890',
    'https://x.com/not-valid/status/1234567890',
    'https://x.com/amoodaniel_/status/1234567890/photo/2',
    'https://x.com/amoodaniel_/status/1234567890/photo/1/extra',
    'https://x.com/amoodaniel_/status/1234567890/extra',
    'seehttps://x.com/amoodaniel_/status/1234567890',
    'https://x.com/amoodaniel_/status/1234567890junk',
    'https://x.com/amoodaniel_/status/1234567890?s=20 junk',
    'https://www.instagram.com/p/ABC123',
    'hello',
  ];

  it.each(invalidLinks)('rejects an invalid X post link: %s', (link) => {
    expect(isXStatusUrl(link)).toBe(false);
  });
});

describe('isInstagramPostUrl', () => {
  const validLinks = [
    'https://www.instagram.com/p/ABC_123-xyz/',
    'https://instagram.com/reel/ABC123?igsh=abc',
    'http://www.instagram.com/reels/a-b_c',
    'https://instagram.com/tv/ABC123#comments',
    'https://instagram.com/amoodaniel_/p/ABC123',
    'https://www.instagram.com/amoo.daniel_/reel/ABC123/',
    'https://instagram.com/share/p/ABC123',
    'https://instagram.com/share/reel/ABC123?igsh=abc',
    'https://instagram.com/share/ABC123',
    'https://instagram.com/p/ABCDE',
    'https://instagram.com/p/ABCDEFGHIJKLMNOPQRSTUVWXYZ1234',
    'https://instagram.com/abcdefghijklmnopqrstuvwxyz1234/p/ABC123',
    'https://instagram.com/reel/ABC123?igsh=abc&utm_source=share#comments',
    '  https://instagram.com/tv/ABC123  ',
    'http://instagram.com/share/ABC123/',
  ];

  it.each(validLinks)('accepts a complete valid Instagram post link: %s', (link) => {
    expect(isInstagramPostUrl(link)).toBe(true);
  });

  const invalidLinks = [
    'https://www.instagram.com/amoodaniel_/',
    'https://www.instagram.com/explore/',
    'https://www.instagram.com/stories/amoodaniel_/1234567890/',
    'https://www.instagram.com/accounts/login/',
    'https://www.instagram.com/p/',
    'instagram.com/p/ABC123',
    'https://example.com/p/ABC123',
    'https://instagram.com.evil.com/p/ABC123',
    'https://notinstagram.com/p/ABC123',
    'https://www.instagram.com/status/ABC123',
    'https://instagram.com/p/ABCD',
    'https://instagram.com/p/ABCDEFGHIJKLMNOPQRSTUVWXYZ12345',
    'https://instagram.com/abcdefghijklmnopqrstuvwxyz12345/p/ABC123',
    'https://instagram.com/p/ABC123/extra',
    'https://instagram.com/p/ABC123/photo/1',
    'https://instagram.com/amoodaniel_/reels/ABC123',
    'https://instagram.com/share/reels/ABC123',
    'seehttps://instagram.com/p/ABC123',
    'https://instagram.com/p/ABC123junk!',
    'https://instagram.com/p/ABC123?igsh=abc junk',
    'https://x.com/amoodaniel_/status/1234567890',
    'hello',
  ];

  it.each(invalidLinks)('rejects an invalid Instagram post link: %s', (link) => {
    expect(isInstagramPostUrl(link)).toBe(false);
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
