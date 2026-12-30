import { esc, t, sameAnswer } from '../util.js';

/**
 * PIN lock: one secret string, typed in. The simplest of the four and the
 * one every other type is modelled on.
 */
export const PinPuzzle = {
  type: 'pin',
  label: () => t('type.pin', 'PIN-Schloss'),
  icon: 'fa-solid fa-keyboard',

  defaults: () => ({ secret: '1234', digitsOnly: true }),

  configHtml(cfg) {
    return `
      <div class="form-group">
        <label>${t('cfg.secret', 'Lösung (PIN)')}</label>
        <div class="form-fields">
          <input type="text" name="secret" value="${esc(cfg.secret ?? '')}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.secretHint', 'Die Zeichenfolge, die eingegeben werden muss.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.digitsOnly', 'Nur Ziffern')}</label>
        <div class="form-fields">
          <input type="checkbox" name="digitsOnly" ${cfg.digitsOnly ? 'checked' : ''}>
        </div>
        <p class="hint">${t('cfg.digitsOnlyHint', 'Zeigt den Spielern ein Ziffernfeld statt eines Textfelds.')}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      secret: form.elements.secret?.value ?? '',
      digitsOnly: !!form.elements.digitsOnly?.checked,
    };
  },

  /** What the GM must fill in before the puzzle can be handed out. */
  validate(cfg) {
    if (!String(cfg.secret ?? '').trim()) {
      return t('err.noSecret', 'Bitte eine Lösung eintragen.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const mode = cfg.digitsOnly ? 'inputmode="numeric" pattern="[0-9]*"' : '';
    return `
      <div class="pk-pin">
        <input class="pk-pin-input" type="text" name="answer" ${mode}
               autocomplete="off" placeholder="${t('pin.placeholder', 'Code eingeben')}">
      </div>`;
  },

  check(cfg, root) {
    const given = root.querySelector('.pk-pin-input')?.value ?? '';
    return sameAnswer(given, cfg.secret);
  },
};
