import type { AiSource } from '@/data/ai';

/* Helpers for the free guide "unlock" on /ai.

   Honesty note: following on either platform is an honour system, not real
   gating. The site has no backend and cannot verify a follow on X or
   Instagram, or that the pasted post is the one that sent the person here.
   The link check covers format only. The site cannot verify that the post
   exists or that it is the one that led the visitor here.
   Step 1 is marked done when the Follow button is clicked, and step 2 only
   checks the shape of the link. The files sit in public/downloads. */

export const AI_UNLOCK_KEY = 'amoo_ai_unlocked';
export const AI_SOURCE_KEY = 'amoo_ai_source';

const X_STATUS_URL = /^https?:\/\/(?:x\.com|www\.x\.com|twitter\.com|www\.twitter\.com|mobile\.twitter\.com)\/(?:[A-Za-z0-9_]{1,15}\/status|i\/status|i\/web\/status)\/[0-9]{10,25}(?:\/(?:photo|video)\/1)?\/?(?:\?[^\s#]*)?(?:#[^\s]*)?$/;
const INSTAGRAM_POST_URL = /^https?:\/\/(?:instagram\.com|www\.instagram\.com)\/(?:(?:p|reel|reels|tv)\/[A-Za-z0-9_-]{5,30}|[A-Za-z0-9_.]{1,30}\/(?:p|reel)\/[A-Za-z0-9_-]{5,30}|share\/(?:(?:p|reel)\/)?[A-Za-z0-9_-]{5,30})\/?(?:\?[^\s#]*)?(?:#[^\s]*)?$/;

export function isXStatusUrl(value: string): boolean {
  return X_STATUS_URL.test(value.trim());
}

export function isInstagramPostUrl(value: string): boolean {
  return INSTAGRAM_POST_URL.test(value.trim());
}

export function isAiSource(value: string | null): value is AiSource {
  return value === 'x' || value === 'instagram';
}

/* Storage can throw (private mode, blocked cookies), so every access is
   wrapped. The page also keeps the state in React, so it still works. */
export function readUnlocked(): boolean {
  try {
    return window.localStorage.getItem(AI_UNLOCK_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) window.localStorage.setItem(AI_UNLOCK_KEY, 'true');
    else window.localStorage.removeItem(AI_UNLOCK_KEY);
  } catch {
    /* ignore: React state carries the unlock for this visit */
  }
}

export function readSource(): AiSource | null {
  try {
    const source = window.localStorage.getItem(AI_SOURCE_KEY);
    return isAiSource(source) ? source : null;
  } catch {
    return null;
  }
}

export function writeSource(source: AiSource): void {
  try {
    window.localStorage.setItem(AI_SOURCE_KEY, source);
  } catch {
    /* ignore: React state carries the choice for this visit */
  }
}
