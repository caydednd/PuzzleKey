import { MODULE_ID, SOCKET, esc, t } from '../util.js';
import { PUZZLE_TYPES, getType } from '../puzzles/index.js';
import { getLock, newLock, engage, release, removeLock, resetAttempts, isLockable } from '../locks.js';

const { ApplicationV2 } = foundry.applications.api;

/**
 * The GM's side: pick a puzzle type, fill it in, lock the document, and hand
 * the puzzle to the players. One window per document.
 */
export class LockConfig extends ApplicationV2 {
  static DEFAULT_OPTIONS = {
    tag: 'div',
    classes: ['puzzlekey', 'puzzlekey-config'],
    window: { title: 'PuzzleKey', icon: 'fa-solid fa-lock', resizable: true },
    position: { width: 540, height: 'auto' },
    actions: {
      save: LockConfig.onSave,
      lock: LockConfig.onLock,
      unlock: LockConfig.onUnlock,
      remove: LockConfig.onRemove,
      resetAttempts: LockConfig.onResetAttempts,
      push: LockConfig.onPush,
      test: LockConfig.onTest,
    },
  };

  constructor({ uuid, ...rest } = {}) {
    super({ ...rest, id: `puzzlekey-config-${String(uuid).replace(/[^a-zA-Z0-9]/g, '-')}` });
    this.uuid = uuid;
    this.document = null;
    this.draft = null;
  }

  async _prepareContext() {
    this.document = await fromUuid(this.uuid);
    if (!this.draft) this.draft = foundry.utils.deepClone(getLock(this.document) ?? newLock('pin'));
    return {};
  }

  /** Pull the form into this.draft so a re-render keeps what was typed. */
  collect() {
    const form = this.element?.querySelector('form');
    if (!form) return this.draft;
    const puzzle = getType(form.elements.type?.value ?? this.draft.type);
    this.draft = {
      ...this.draft,
      type: puzzle.type,
      title: form.elements.title?.value ?? '',
      flavour: form.elements.flavour?.value ?? '',
      maxAttempts: Number(form.elements.maxAttempts?.value ?? 0) || 0,
      revealTo: form.elements.revealTo?.value ?? 'observer',
      onSuccessMacro: form.elements.onSuccessMacro?.value ?? '',
      onFailureMacro: form.elements.onFailureMacro?.value ?? '',
      config: puzzle.readConfig(form),
    };
    return this.draft;
  }

  async _renderHTML() {
    const document = this.document;
    if (!document) {
      return `<section class="pk-body"><p class="pk-error">${t('err.gone', 'Dieses Dokument gibt es nicht mehr.')}</p></section>`;
    }
    if (!isLockable(document)) {
      return `<section class="pk-body"><p class="pk-error">${t('err.notLockable', 'Diesen Dokumenttyp kann PuzzleKey nicht sperren.')}</p></section>`;
    }

    const lock = this.draft;
    const stored = getLock(document);
    const puzzle = getType(lock.type);

    const types = Object.values(PUZZLE_TYPES).map((p) =>
      `<option value="${esc(p.type)}" ${p.type === lock.type ? 'selected' : ''}>${esc(p.label())}</option>`).join('');

    const state = !stored ? t('cfg.stateNone', 'Noch kein Rätsel gespeichert.')
      : stored.blocked ? t('cfg.stateBlocked', 'Versuche aufgebraucht — das Rätsel nimmt nichts mehr an.')
      : stored.locked ? t('cfg.stateLocked', 'Gesperrt.')
      : stored.solved ? t('cfg.stateSolved', 'Gelöst und freigegeben.')
      : t('cfg.stateOpen', 'Gespeichert, aber offen.');

    const counter = stored && Number(stored.maxAttempts ?? 0) > 0
      ? `<p class="pk-state"><i class="fa-solid fa-hourglass-half"></i> ${t('cfg.attemptsUsed', 'Versuche: {used} von {max}', {
          used: Number(stored.attempts ?? 0), max: Number(stored.maxAttempts ?? 0),
        })}</p>`
      : '';

    return `
      <form class="pk-config">
        <p class="pk-state"><i class="fa-solid fa-circle-info"></i> ${esc(document.name ?? document.documentName)} — ${esc(state)}</p>
        ${counter}

        <div class="form-group">
          <label>${t('cfg.type', 'Rätselart')}</label>
          <div class="form-fields"><select name="type">${types}</select></div>
        </div>

        <div class="form-group">
          <label>${t('cfg.title', 'Überschrift')}</label>
          <div class="form-fields">
            <input type="text" name="title" value="${esc(lock.title ?? '')}"
                   placeholder="${esc(document.name ?? '')}">
          </div>
        </div>

        <div class="form-group stacked">
          <label>${t('cfg.flavour', 'Beschreibung für die Spieler')}</label>
          <div class="form-fields">
            <textarea name="flavour" rows="2">${esc(lock.flavour ?? '')}</textarea>
          </div>
        </div>

        <fieldset class="pk-fieldset">
          <legend>${esc(puzzle.label())}</legend>
          ${puzzle.configHtml(lock.config ?? {})}
        </fieldset>

        <div class="form-group">
          <label>${t('cfg.maxAttempts', 'Versuche')}</label>
          <div class="form-fields">
            <input type="number" name="maxAttempts" min="0" step="1" value="${Number(lock.maxAttempts ?? 0)}">
          </div>
          <p class="hint">${t('cfg.maxAttemptsHint', '0 bedeutet unbegrenzt. Sind die Versuche aufgebraucht, nimmt das Rätsel nichts mehr an, bis du es hier wieder freigibst. Dabei läuft auch das Fehlschlag-Makro.')}</p>
        </div>

        <div class="form-group">
          <label>${t('cfg.revealTo', 'Freigabe als')}</label>
          <div class="form-fields">
            <select name="revealTo">
              <option value="observer" ${lock.revealTo === 'observer' ? 'selected' : ''}>${t('cfg.revealObserver', 'Beobachter')}</option>
              <option value="owner" ${lock.revealTo === 'owner' ? 'selected' : ''}>${t('cfg.revealOwner', 'Besitzer')}</option>
            </select>
          </div>
          <p class="hint">${t('cfg.revealToHint', 'Gilt nur, wenn vorher niemand Rechte hatte. Sonst werden die alten Rechte zurückgegeben.')}</p>
        </div>

        <div class="form-group">
          <label>${t('cfg.onSuccess', 'Makro bei Erfolg')}</label>
          <div class="form-fields">
            <input type="text" name="onSuccessMacro" value="${esc(lock.onSuccessMacro ?? '')}" placeholder="${t('cfg.macroPlaceholder', 'Name oder ID')}">
          </div>
        </div>

        <div class="form-group">
          <label>${t('cfg.onFailure', 'Makro bei Fehlschlag')}</label>
          <div class="form-fields">
            <input type="text" name="onFailureMacro" value="${esc(lock.onFailureMacro ?? '')}" placeholder="${t('cfg.macroPlaceholder', 'Name oder ID')}">
          </div>
        </div>

        <footer class="pk-footer">
          <button type="button" data-action="test"><i class="fa-solid fa-eye"></i> ${t('cfg.test', 'Ansehen')}</button>
          <button type="button" data-action="remove" ${stored ? '' : 'disabled'}><i class="fa-solid fa-trash"></i> ${t('cfg.remove', 'Entfernen')}</button>
          ${stored && (stored.blocked === true || Number(stored.attempts ?? 0) > 0)
            ? `<button type="button" data-action="resetAttempts"><i class="fa-solid fa-rotate-left"></i> ${t('cfg.resetAttempts', 'Versuche freigeben')}</button>`
            : ''}
          ${stored?.locked
            ? `<button type="button" data-action="unlock"><i class="fa-solid fa-lock-open"></i> ${t('cfg.unlock', 'Freigeben')}</button>
               <button type="button" data-action="push" class="pk-primary"><i class="fa-solid fa-paper-plane"></i> ${t('cfg.push', 'An alle schicken')}</button>`
            : `<button type="button" data-action="save"><i class="fa-solid fa-floppy-disk"></i> ${t('cfg.save', 'Speichern')}</button>
               <button type="button" data-action="lock" class="pk-primary"><i class="fa-solid fa-lock"></i> ${t('cfg.lock', 'Sperren')}</button>`}
        </footer>
      </form>`;
  }

  _replaceHTML(result, content) {
    content.innerHTML = result;
    const select = content.querySelector('select[name="type"]');
    select?.addEventListener('change', async (ev) => {
      const puzzle = getType(ev.target.value);
      this.collect();
      this.draft.type = puzzle.type;
      this.draft.config = puzzle.defaults();
      await this.render();
    });
    // A file picker for each image-path field, where the game has one.
    for (const button of content.querySelectorAll('[data-pk-pick]')) {
      button.addEventListener('click', () => LockConfig.pickFile(button));
    }
  }

  static async pickFile(button) {
    const target = button.parentElement?.querySelector('input, textarea');
    if (!target) return;
    const FP = foundry.applications?.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    if (!FP) return;
    new FP({
      type: 'image',
      callback: (path) => {
        if (target.tagName === 'TEXTAREA') target.value = `${target.value.trim()}\n${path}`.trim();
        else target.value = path;
      },
    }).render(true);
  }

  /** Validate and write the lock to the document, locked or not. */
  async store({ locked }) {
    const draft = this.collect();
    const puzzle = getType(draft.type);
    const problem = puzzle.validate(draft.config ?? {});
    if (problem) {
      ui.notifications.warn(problem);
      return false;
    }
    if (locked) {
      await engage(this.document, draft);
    } else {
      await this.document.update({
        [`flags.${MODULE_ID}.lock`]: { ...draft, locked: false, solved: false, attempts: 0, blocked: false },
      });
    }
    this.draft = foundry.utils.deepClone(getLock(this.document));
    await this.render();
    return true;
  }

  static async onSave() {
    if (await this.store({ locked: false })) {
      ui.notifications.info(t('msg.saved', 'Das Rätsel ist gespeichert.'));
    }
  }

  static async onLock() {
    if (await this.store({ locked: true })) {
      ui.notifications.info(t('msg.locked', 'Gesperrt. Jetzt kannst du das Rätsel an die Gruppe schicken.'));
    }
  }

  static async onUnlock() {
    await release(this.document, { solvedBy: null });
    this.draft = foundry.utils.deepClone(getLock(this.document));
    await this.render();
  }

  /** Give the players their attempts back after they were used up. */
  static async onResetAttempts() {
    await resetAttempts(this.document);
    this.draft = foundry.utils.deepClone(getLock(this.document));
    await this.render();
    ui.notifications.info(t('msg.attemptsReset', 'Die Versuche sind wieder freigegeben.'));
  }

  static async onRemove() {
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: t('cfg.remove', 'Entfernen') },
      content: `<p>${t('cfg.removeConfirm', 'Das Rätsel wird von diesem Dokument entfernt und die alten Rechte werden zurückgegeben.')}</p>`,
    });
    if (!ok) return;
    await removeLock(this.document);
    this.draft = newLock('pin');
    await this.render();
  }

  /** Open the puzzle on every connected client. */
  static async onPush() {
    const { openPuzzle } = await import('./puzzle-dialog.js');
    game.socket.emit(SOCKET, { action: 'push', uuid: this.uuid });
    await openPuzzle(this.uuid);
  }

  /** Look at the puzzle yourself without touching the document. */
  static async onTest() {
    const draft = this.collect();
    const puzzle = getType(draft.type);
    const problem = puzzle.validate(draft.config ?? {});
    if (problem) return ui.notifications.warn(problem);
    await foundry.applications.api.DialogV2.prompt({
      window: { title: `${puzzle.label()} — ${t('cfg.test', 'Ansehen')}` },
      content: `<div class="puzzlekey"><div class="pk-puzzle">${puzzle.puzzleHtml(draft.config ?? {})}</div></div>`,
      ok: { label: t('cfg.close', 'Schließen') },
    });
  }
}

/**
 * Locking, releasing or clearing a lock happens outside this window, so draw
 * it again whenever the document changes instead of leaving a stale state on
 * screen.
 */
Hooks.on('puzzlekeyLockChanged', (document) => {
  const id = `puzzlekey-config-${String(document?.uuid).replace(/[^a-zA-Z0-9]/g, '-')}`;
  const app = foundry.applications.instances?.get?.(id);
  if (!app?.rendered) return;
  app.draft = null;
  app.render();
});

export async function openLockConfig(uuid) {
  const id = `puzzlekey-config-${String(uuid).replace(/[^a-zA-Z0-9]/g, '-')}`;
  const existing = foundry.applications.instances?.get?.(id);
  if (existing) {
    existing.bringToFront?.();
    await existing.render();
    return existing;
  }
  const app = new LockConfig({ uuid });
  await app.render(true);
  return app;
}
