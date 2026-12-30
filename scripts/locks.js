import { MODULE_ID, t } from './util.js';
import { getType } from './puzzles/index.js';

/**
 * A lock lives in the document's own flags, so it travels with the document
 * through export, import and duplication. Locking works through Foundry's
 * own ownership (or, for a token, its hidden flag) rather than by blocking
 * the sheet: that way a locked document stays locked even for a client that
 * has this module switched off.
 */

const OWNERSHIP = () => CONST.DOCUMENT_OWNERSHIP_LEVELS;

/** Documents this module can lock, and how. */
export const LOCKABLE = {
  JournalEntry: 'ownership',
  Actor: 'ownership',
  Item: 'ownership',
  Token: 'hidden',
  Scene: 'ownership',
};

export function isLockable(document) {
  return !!LOCKABLE[document?.documentName];
}

export function getLock(document) {
  return document?.getFlag?.(MODULE_ID, 'lock') ?? null;
}

export function isLocked(document) {
  const lock = getLock(document);
  return !!lock && lock.locked === true;
}

/** True once the attempts are used up and the GM has not handed it back. */
export function isBlocked(document) {
  const lock = getLock(document);
  return !!lock && lock.blocked === true;
}

export function newLock(type) {
  const puzzle = getType(type);
  return {
    locked: false,
    solved: false,
    type: puzzle.type,
    title: '',
    flavour: '',
    attempts: 0,
    blocked: false,
    maxAttempts: 0,
    relockOnFail: false,
    onSuccessMacro: '',
    onFailureMacro: '',
    revealTo: 'observer',
    config: puzzle.defaults(),
  };
}

/** The ownership level a solved document is handed back at. */
function revealLevel(lock) {
  const levels = OWNERSHIP();
  return lock.revealTo === 'owner' ? levels.OWNER : levels.OBSERVER;
}

/**
 * Tell any open window that this document's lock changed, so the GM's config
 * sheet does not keep showing the state from before.
 */
function notifyChange(document) {
  Hooks.callAll('puzzlekeyLockChanged', document);
}

/**
 * Close the lock. The ownership the document had is kept, so unlocking
 * restores exactly what the GM set up rather than a guess at it.
 */
export async function engage(document, lock) {
  const how = LOCKABLE[document.documentName];
  const patch = { [`flags.${MODULE_ID}.lock`]: { ...lock, locked: true, solved: false, attempts: 0, blocked: false } };

  if (how === 'ownership') {
    const previous = foundry.utils.deepClone(document.ownership ?? {});
    patch[`flags.${MODULE_ID}.previousOwnership`] = previous;
    patch.ownership = { ...previous, default: OWNERSHIP().NONE };
    // A player who owns it individually would walk straight past the lock.
    for (const key of Object.keys(previous)) {
      if (key !== 'default') patch.ownership[key] = OWNERSHIP().NONE;
    }
  } else if (how === 'hidden') {
    patch[`flags.${MODULE_ID}.previousHidden`] = document.hidden === true;
    patch.hidden = true;
  }

  await document.update(patch);
  notifyChange(document);
}

/** Open the lock and give the content back. */
export async function release(document, { solvedBy = null } = {}) {
  const lock = getLock(document);
  if (!lock) return;
  const how = LOCKABLE[document.documentName];
  const patch = {
    [`flags.${MODULE_ID}.lock`]: { ...lock, locked: false, solved: true, attempts: 0, blocked: false },
  };

  if (how === 'ownership') {
    const previous = document.getFlag(MODULE_ID, 'previousOwnership');
    patch.ownership = previous && Object.keys(previous).length
      ? previous
      : { default: revealLevel(lock) };
    // If the GM had locked everyone out to begin with, reveal anyway.
    if ((patch.ownership.default ?? 0) === OWNERSHIP().NONE) {
      patch.ownership = { ...patch.ownership, default: revealLevel(lock) };
    }
  } else if (how === 'hidden') {
    patch.hidden = document.getFlag(MODULE_ID, 'previousHidden') === true;
  }

  // The saved state has served its purpose; leave no stale flags behind.
  patch[`flags.${MODULE_ID}.-=previousOwnership`] = null;
  patch[`flags.${MODULE_ID}.-=previousHidden`] = null;

  await document.update(patch);
  notifyChange(document);
  await runMacro(lock.onSuccessMacro, { document, lock, solvedBy });

  const name = document.name ?? document.documentName;
  const who = solvedBy ? game.users.get(solvedBy)?.name : null;
  const message = who
    ? t('msg.solvedBy', '{who} hat das Rätsel an "{name}" gelöst.', { who, name })
    : t('msg.solved', 'Das Rätsel an "{name}" ist gelöst.', { name });
  ui.notifications.info(message);
  if (game.settings.get(MODULE_ID, 'announceInChat')) {
    await ChatMessage.create({ content: `<p><i class="fa-solid fa-unlock"></i> ${message}</p>` });
  }
}

/** Record a wrong answer and say whether the lock bit back. */
export async function registerFailure(document, { by = null } = {}) {
  const lock = getLock(document);
  if (!lock) return { exhausted: false, attempts: 0, max: 0, blocked: false };

  const max = Number(lock.maxAttempts ?? 0);

  // Once the attempts are used up the puzzle stays shut until the GM hands it
  // back, so a late answer neither counts nor starts the count over.
  if (lock.blocked === true) {
    return { exhausted: true, attempts: Number(lock.attempts ?? 0), max, blocked: true };
  }

  const attempts = Number(lock.attempts ?? 0) + 1;
  const exhausted = max > 0 && attempts >= max;

  await document.update({
    [`flags.${MODULE_ID}.lock`]: { ...lock, attempts, blocked: exhausted },
  });
  notifyChange(document);

  if (exhausted) {
    await runMacro(lock.onFailureMacro, { document, lock, solvedBy: by });
    const name = document.name ?? document.documentName;
    ui.notifications.warn(t('msg.exhausted', 'Die Versuche an "{name}" sind aufgebraucht. Das Rätsel nimmt nichts mehr an, bis du es wieder freigibst.', { name }));
  }

  return { exhausted, attempts, max, blocked: exhausted };
}

/** Hand the puzzle back after the attempts were used up. */
export async function resetAttempts(document) {
  const lock = getLock(document);
  if (!lock) return;
  await document.update({
    [`flags.${MODULE_ID}.lock`]: { ...lock, attempts: 0, blocked: false },
  });
  notifyChange(document);
}

/** Run a macro by id or name, if the GM named one. */
async function runMacro(idOrName, scope) {
  const key = String(idOrName ?? '').trim();
  if (!key) return;
  const macro = game.macros.get(key) ?? game.macros.getName(key);
  if (!macro) {
    ui.notifications.warn(t('msg.macroMissing', 'Makro "{key}" nicht gefunden.', { key }));
    return;
  }
  try {
    await macro.execute({ puzzlekey: scope });
  } catch (err) {
    console.error(`${MODULE_ID} | macro failed`, err);
    ui.notifications.error(t('msg.macroFailed', 'Das Makro "{key}" ist fehlgeschlagen. Einzelheiten stehen in der Konsole.', { key }));
  }
}

/** Take the lock off entirely, flags and all. */
export async function removeLock(document) {
  const how = LOCKABLE[document.documentName];
  const patch = {};
  if (how === 'ownership') {
    const previous = document.getFlag(MODULE_ID, 'previousOwnership');
    if (previous && Object.keys(previous).length) patch.ownership = previous;
  } else if (how === 'hidden') {
    patch.hidden = document.getFlag(MODULE_ID, 'previousHidden') === true;
  }
  if (Object.keys(patch).length) await document.update(patch);
  await document.unsetFlag(MODULE_ID, 'lock');
  await document.unsetFlag(MODULE_ID, 'previousOwnership');
  await document.unsetFlag(MODULE_ID, 'previousHidden');
  notifyChange(document);
}

/** Every document in the world this module has a lock on. */
export function allLocked() {
  const out = [];
  const collections = [game.journal, game.actors, game.items, game.scenes].filter(Boolean);
  for (const collection of collections) {
    for (const document of collection) {
      if (getLock(document)) out.push(document);
    }
  }
  for (const scene of game.scenes ?? []) {
    for (const token of scene.tokens ?? []) {
      if (getLock(token)) out.push(token);
    }
  }
  return out;
}
