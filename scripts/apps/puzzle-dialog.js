import { MODULE_ID, SOCKET, esc, t, forget } from '../util.js';
import { getType } from '../puzzles/index.js';
import { getLock, release, registerFailure } from '../locks.js';

const { ApplicationV2 } = foundry.applications.api;

/**
 * The window a player sees. It never writes to the document itself: a player
 * has no permission on a locked document, so the verdict goes to the GM's
 * client over the socket and the GM's client does the unlocking.
 */
export class PuzzleDialog extends ApplicationV2 {
  static DEFAULT_OPTIONS = {
    tag: 'div',
    classes: ['puzzlekey', 'puzzlekey-dialog'],
    window: { title: 'PuzzleKey', icon: 'fa-solid fa-lock', resizable: true },
    position: { width: 520, height: 'auto' },
    actions: {
      submit: PuzzleDialog.onSubmit,
      reset: PuzzleDialog.onReset,
    },
  };

  constructor({ uuid, ...rest } = {}) {
    super({ ...rest, id: `puzzlekey-dialog-${String(uuid).replace(/[^a-zA-Z0-9]/g, '-')}` });
    this.uuid = uuid;
    this.document = null;
    this.message = null;
    this.done = false;
  }

  async _prepareContext() {
    this.document = await fromUuid(this.uuid);
    return {};
  }

  async _renderHTML() {
    if (!this.document) {
      return `<section class="pk-body"><p class="pk-error">${t('err.gone', 'Dieses Dokument gibt es nicht mehr.')}</p></section>`;
    }
    const lock = getLock(this.document);
    if (!lock) {
      return `<section class="pk-body"><p class="pk-error">${t('err.noLock', 'An diesem Dokument hängt kein Rätsel.')}</p></section>`;
    }

    const puzzle = getType(lock.type);
    const heading = lock.title || this.document.name || puzzle.label();
    const max = Number(lock.maxAttempts ?? 0);
    const left = max > 0 ? Math.max(0, max - Number(lock.attempts ?? 0)) : null;

    const flavour = lock.flavour ? `<p class="pk-flavour">${esc(lock.flavour)}</p>` : '';
    const attempts = left === null ? ''
      : `<p class="pk-attempts">${t('dlg.attemptsLeft', 'Verbleibende Versuche: {n}', { n: left })}</p>`;
    const note = this.message
      ? `<p class="pk-message ${this.message.type}">${esc(this.message.text)}</p>`
      : '';

    if (lock.blocked === true) {
      return `
        <section class="pk-body">
          <h2 class="pk-heading"><i class="fa-solid fa-ban"></i> ${esc(heading)}</h2>
          <p class="pk-message bad">${t('dlg.blocked', 'Die Versuche sind aufgebraucht.')}</p>
          <p class="pk-flavour">${t('dlg.blockedHint', 'Das Rätsel nimmt keine Antworten mehr an, bis die Spielleitung es wieder freigibt.')}</p>
        </section>`;
    }

    if (this.done) {
      return `
        <section class="pk-body">
          <h2 class="pk-heading"><i class="fa-solid fa-lock-open"></i> ${esc(heading)}</h2>
          <p class="pk-message good">${t('dlg.solved', 'Gelöst. Der Inhalt ist freigegeben.')}</p>
        </section>`;
    }

    return `
      <section class="pk-body">
        <h2 class="pk-heading"><i class="${esc(puzzle.icon)}"></i> ${esc(heading)}</h2>
        ${flavour}
        <div class="pk-puzzle" data-puzzle="${esc(puzzle.type)}">
          ${puzzle.puzzleHtml(lock.config ?? {})}
        </div>
        ${attempts}
        ${note}
        <footer class="pk-footer">
          <button type="button" data-action="reset">
            <i class="fa-solid fa-rotate-left"></i> ${t('dlg.reset', 'Zurücksetzen')}
          </button>
          <button type="button" data-action="submit" class="pk-primary">
            <i class="fa-solid fa-key"></i> ${t('dlg.try', 'Versuchen')}
          </button>
        </footer>
      </section>`;
  }

  _replaceHTML(result, content) {
    content.innerHTML = result;
    const root = content.querySelector('.pk-puzzle');
    if (!root) return;

    const lock = getLock(this.document);
    getType(lock?.type).wire?.(root, this);

    // Enter submits, the way any lock in a game would expect.
    for (const field of root.querySelectorAll('input')) {
      field.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          PuzzleDialog.onSubmit.call(this, ev);
        }
      });
    }
    root.querySelector('input')?.focus();
  }

  static async onSubmit() {
    if (this.done) return;
    const root = this.element?.querySelector('.pk-puzzle');
    const lock = getLock(this.document);
    if (!root || !lock) return;

    if (lock.blocked === true) {
      this.message = { type: 'bad', text: t('dlg.blocked', 'Die Versuche sind aufgebraucht.') };
      await this.render();
      return;
    }

    const puzzle = getType(lock.type);

    if (puzzle.check(lock.config ?? {}, root, this)) {
      this.done = true;
      this.message = null;
      await this.render();
      if (game.user.isGM) await release(this.document, { solvedBy: game.user.id });
      else game.socket.emit(SOCKET, { action: 'solved', uuid: this.uuid, userId: game.user.id });
      return;
    }

    if (game.user.isGM) {
      const { exhausted } = await registerFailure(this.document, { by: game.user.id });
      this.message = {
        type: 'bad',
        text: exhausted
          ? t('dlg.exhausted', 'Die Versuche sind aufgebraucht.')
          : t('dlg.wrong', 'Das war nicht richtig.'),
      };
    } else {
      game.socket.emit(SOCKET, { action: 'failed', uuid: this.uuid, userId: game.user.id });
      this.message = { type: 'bad', text: t('dlg.wrong', 'Das war nicht richtig.') };
    }
    await this.render();
  }

  static async onReset() {
    this.message = null;
    // Some puzzles hold what the player has set up so far on the app, so that
    // a wrong answer does not wipe it. Reset is where that is thrown away.
    forget(this);
    getType(getLock(this.document)?.type).reset?.(this);
    await this.render();
  }
}

/** Open, or bring forward, the puzzle for one document. */
export async function openPuzzle(uuid) {
  const id = `puzzlekey-dialog-${String(uuid).replace(/[^a-zA-Z0-9]/g, '-')}`;
  const existing = foundry.applications.instances?.get?.(id);
  if (existing) {
    existing.bringToFront?.();
    await existing.render();
    return existing;
  }
  const app = new PuzzleDialog({ uuid });
  await app.render(true);
  return app;
}

/**
 * A player's window has to follow the document: the GM's client is the one
 * that writes the last failure, so without this the window would go on taking
 * answers there, and would stay shut after the GM handed the puzzle back.
 */
for (const name of ['JournalEntry', 'Actor', 'Item', 'Scene', 'Token']) {
  Hooks.on(`update${name}`, (document) => {
    const id = `puzzlekey-dialog-${String(document?.uuid).replace(/[^a-zA-Z0-9]/g, '-')}`;
    const app = foundry.applications.instances?.get?.(id);
    if (app?.rendered) app.render();
  });
}

export { MODULE_ID };
