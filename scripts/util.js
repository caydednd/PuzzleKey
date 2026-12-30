/**
 * Shared helpers. Nothing in here touches the Foundry API beyond
 * foundry.utils, so it stays usable from every other file.
 */

export const MODULE_ID = 'puzzlekey';
export const SOCKET = `module.${MODULE_ID}`;

/** Escape text before it goes into innerHTML. */
export const esc = foundry.utils?.escapeHTML
  || ((s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c])));

/** Localisation with a literal fallback, so a missing key never shows a raw id. */
export function t(key, fallback, data) {
  const full = `PUZZLEKEY.${key}`;
  const out = data ? game.i18n.format(full, data) : game.i18n.localize(full);
  return out === full ? (fallback ?? key) : out;
}

/** Durstenfeld shuffle on a copy. */
export function shuffled(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Compare two answers the forgiving way: case and surrounding blanks are
 * ignored, because a player typing "Rose " should not fail on a space.
 */
export function sameAnswer(a, b) {
  return String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
}

export function uid() {
  return foundry.utils.randomID(10);
}
