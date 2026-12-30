import { MODULE_ID, SOCKET, t } from './util.js';
import { PUZZLE_TYPES, getType } from './puzzles/index.js';
import {
  LOCKABLE, isLockable, isLocked, isBlocked, getLock, newLock,
  engage, release, registerFailure, resetAttempts, removeLock, allLocked,
} from './locks.js';
import { openPuzzle, PuzzleDialog } from './apps/puzzle-dialog.js';
import { openLockConfig, LockConfig } from './apps/lock-config.js';

/* -------------------------------------------- */
/*  Settings                                     */
/* -------------------------------------------- */

function registerSettings() {
  game.settings.register(MODULE_ID, 'announceInChat', {
    name: t('set.announce', 'Erfolg im Chat melden'),
    hint: t('set.announceHint', 'Schreibt eine Nachricht in den Chat, sobald ein Rätsel gelöst ist.'),
    scope: 'world',
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(MODULE_ID, 'playersMayRetry', {
    name: t('set.retry', 'Spieler dürfen erneut öffnen'),
    hint: t('set.retryHint', 'Erlaubt es Spielern, ein gesperrtes Dokument im Verzeichnis erneut anzuklicken und das Rätsel noch einmal zu öffnen.'),
    scope: 'world',
    config: true,
    type: Boolean,
    default: true,
  });
}

/* -------------------------------------------- */
/*  Socket                                       */
/* -------------------------------------------- */

/**
 * A player has no write access to a locked document, so every verdict is
 * sent here and carried out by exactly one GM client.
 */
function registerSocket() {
  game.socket.on(SOCKET, async (data = {}) => {
    if (data.action === 'push') {
      if (!game.user.isGM) await openPuzzle(data.uuid);
      return;
    }

    // Only one GM acts, or the document would be written several times over.
    if (game.users.activeGM?.id !== game.user.id) return;

    const document = await fromUuid(data.uuid);
    if (!document) return;

    if (data.action === 'solved') await release(document, { solvedBy: data.userId });
    else if (data.action === 'failed') await registerFailure(document, { by: data.userId });
  });
}

/* -------------------------------------------- */
/*  Directory buttons                            */
/* -------------------------------------------- */

const DIRECTORY_HOOKS = {
  renderJournalDirectory: 'JournalEntry',
  renderActorDirectory: 'Actor',
  renderItemDirectory: 'Item',
  renderSceneDirectory: 'Scene',
};

/** Mark locked entries in a directory and give the GM a way in. */
function decorateDirectory(app, element) {
  const root = element instanceof HTMLElement ? element : app.element;
  if (!root) return;

  for (const entry of root.querySelectorAll('[data-entry-id], [data-document-id]')) {
    const id = entry.dataset.entryId ?? entry.dataset.documentId;
    const collection = app.collection ?? app.documents;
    const document = collection?.get?.(id);
    if (!document || !isLockable(document)) continue;

    const lock = getLock(document);
    if (!lock) continue;

    entry.classList.add('pk-has-lock');
    entry.classList.toggle('pk-is-locked', lock.locked === true);

    if (!entry.querySelector('.pk-entry-button')) {
      const button = makeEntryButton(document, lock);
      entry.appendChild(button);
    }
  }
}

function makeEntryButton(document, lock) {
  const button = window.document.createElement('a');
  button.className = 'pk-entry-button';
  button.innerHTML = `<i class="fa-solid ${lock.locked ? 'fa-lock' : 'fa-lock-open'}"></i>`;
  button.dataset.tooltip = lock.locked
    ? t('ui.openPuzzle', 'Rätsel öffnen')
    : t('ui.editPuzzle', 'Rätsel bearbeiten');
  button.addEventListener('click', async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (game.user.isGM && !ev.shiftKey) await openLockConfig(document.uuid);
    else await openPuzzle(document.uuid);
  });
  return button;
}

/** The GM's entry point: a context-menu item on every lockable document. */
function addContextOption(options, getDocument) {
  options.push({
    name: t('ui.puzzleKey', 'PuzzleKey'),
    icon: '<i class="fa-solid fa-lock"></i>',
    condition: (target) => game.user.isGM && isLockable(getDocument(target)),
    callback: (target) => openLockConfig(getDocument(target)?.uuid),
  });
}

/* -------------------------------------------- */
/*  Boot                                         */
/* -------------------------------------------- */

Hooks.once('init', () => {
  registerSettings();
  console.log(`${MODULE_ID} | initialised`);
});

Hooks.once('ready', () => {
  registerSocket();

  const module = game.modules.get(MODULE_ID);
  if (module) {
    module.api = {
      openPuzzle,
      openLockConfig,
      getLock,
      isLocked,
      isBlocked,
      resetAttempts,
      newLock,
      engage,
      release,
      removeLock,
      allLocked,
      types: PUZZLE_TYPES,
      getType,
      LOCKABLE,
    };
  }

  console.log(`${MODULE_ID} | ready`);
});

for (const [hook, documentName] of Object.entries(DIRECTORY_HOOKS)) {
  Hooks.on(hook, (app, element) => {
    try {
      decorateDirectory(app, element);
    } catch (err) {
      console.error(`${MODULE_ID} | ${hook} failed`, err, documentName);
    }
  });
}

// Context menus differ a little per directory, hence one hook each.
Hooks.on('getJournalEntryContextOptions', (app, options) =>
  addContextOption(options, (li) => game.journal.get(li.dataset?.entryId ?? li.dataset?.documentId)));
Hooks.on('getActorContextOptions', (app, options) =>
  addContextOption(options, (li) => game.actors.get(li.dataset?.entryId ?? li.dataset?.documentId)));
Hooks.on('getItemContextOptions', (app, options) =>
  addContextOption(options, (li) => game.items.get(li.dataset?.entryId ?? li.dataset?.documentId)));
Hooks.on('getSceneContextOptions', (app, options) =>
  addContextOption(options, (li) => game.scenes.get(li.dataset?.entryId ?? li.dataset?.documentId)));

// Older hook names, kept so the module also works on v13.
Hooks.on('getJournalDirectoryEntryContext', (html, options) =>
  addContextOption(options, (li) => game.journal.get(li.dataset?.entryId ?? li.dataset?.documentId)));
Hooks.on('getActorDirectoryEntryContext', (html, options) =>
  addContextOption(options, (li) => game.actors.get(li.dataset?.entryId ?? li.dataset?.documentId)));
Hooks.on('getItemDirectoryEntryContext', (html, options) =>
  addContextOption(options, (li) => game.items.get(li.dataset?.entryId ?? li.dataset?.documentId)));
Hooks.on('getSceneDirectoryEntryContext', (html, options) =>
  addContextOption(options, (li) => game.scenes.get(li.dataset?.entryId ?? li.dataset?.documentId)));

export { PuzzleDialog, LockConfig, openPuzzle, openLockConfig };
