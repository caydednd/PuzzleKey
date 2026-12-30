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

/**
 * Somewhere to keep what a player has set up so far. A wrong answer re-renders
 * the whole dialog, and nobody wants to dial a cryptex or re-solve half a
 * sliding puzzle because of it, so the state lives on the application and
 * survives the redraw. Reset is what throws it away.
 *
 * `valid` guards against a stale shape: the GM may have changed the puzzle
 * since, in which case the kept state no longer fits and a fresh one is made.
 */
export function keep(app, key, make, valid) {
  if (!app) return make();
  if (!app._pkState) app._pkState = {};
  const held = app._pkState[key];
  const fits = held !== undefined && held !== null && (!valid || valid(held));
  if (!fits) app._pkState[key] = make();
  return app._pkState[key];
}

/** Throw away kept state: one key, or everything. */
export function forget(app, key) {
  if (!app?._pkState) return;
  if (key) delete app._pkState[key];
  else app._pkState = {};
}

/** A whole number from a form field, clamped to a range. */
export function clampInt(value, min, max, fallback) {
  const n = Number.parseInt(String(value ?? '').trim(), 10);
  if (!Number.isInteger(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

/**
 * The lock a dialog is showing, read straight off the document.
 *
 * The puzzle modules cannot import locks.js for this: locks.js imports the
 * puzzle registry, so the import would run in a circle.
 */
export function lockOf(app) {
  return app?.document?.getFlag?.(MODULE_ID, 'lock') ?? null;
}
