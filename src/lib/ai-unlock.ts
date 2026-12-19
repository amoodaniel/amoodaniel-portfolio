/* Helpers for the free guide "unlock" on /ai.

   Honesty note: this is an honour system, not real gating. The site has no
   backend and cannot verify that someone follows an account on X, or that the
   pasted post is the one that sent them here. Step 1 is marked done when the
   Follow button is clicked, and step 2 only checks that the value is shaped
   like a link to a post on X. The files themselves sit in public/downloads. */

export const AI_UNLOCK_KEY = 'amoo_ai_unlocked';

const X_STATUS_URL = /^https?:\/\/(www\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+/;

export function isXStatusUrl(value: string): boolean {
  return X_STATUS_URL.test(value.trim());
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
