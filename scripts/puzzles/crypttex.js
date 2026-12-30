import { esc, t, sameAnswer } from '../util.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Fold umlauts and sharp s down to the plain alphabet before enciphering. */
function fold(word) {
  return String(word ?? '')
    .toUpperCase()
    .replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE')
    .replace(/ß/gi, 'SS');
}

/** Letter -> number, with a shift. A=1 at shift 0, A=2 at shift 1, wrapping at Z. */
export function encipher(word, shift) {
  return fold(word).split('').map((ch) => {
    const at = ALPHABET.indexOf(ch);
    if (at < 0) return null;
    return ((at + Number(shift || 0)) % 26) + 1;
  }).filter((n) => n !== null);
}

/**
 * Kryptex: the players see the solution word as numbers and have to turn it
 * back into letters. The shift is the key the GM hands out in play.
 */
export const CrypttexPuzzle = {
  type: 'crypttex',
  label: () => t('type.crypttex', 'Kryptex'),
  icon: 'fa-solid fa-scroll',

  defaults: () => ({ secret: 'ROSE', shift: 0, showKey: true }),

  configHtml(cfg) {
    const preview = encipher(cfg.secret, cfg.shift).join(' - ') || '—';
    return `
      <div class="form-group">
        <label>${t('cfg.secretWord', 'Lösungswort')}</label>
        <div class="form-fields">
          <input type="text" name="secret" value="${esc(cfg.secret ?? '')}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.secretWordHint', 'Umlaute werden zu AE, OE, UE, ß zu SS. Nur Buchstaben zählen.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.shift', 'Verschiebung')}</label>
        <div class="form-fields">
          <input type="number" name="shift" value="${Number(cfg.shift ?? 0)}" min="0" max="25" step="1">
        </div>
        <p class="hint">${t('cfg.shiftHint', 'Bei 0 ist A = 1, bei 1 ist A = 2 und so weiter.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.showKey', 'Schlüssel mitliefern')}</label>
        <div class="form-fields">
          <input type="checkbox" name="showKey" ${cfg.showKey ? 'checked' : ''}>
        </div>
        <p class="hint">${t('cfg.showKeyHint', 'Zeigt den Spielern, wie A auf eine Zahl abgebildet wird. Ohne Haken müssen sie den Schlüssel im Spiel finden.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields"><code class="pk-preview">${esc(preview)}</code></div>
      </div>`;
  },

  readConfig(form) {
    return {
      secret: form.elements.secret?.value ?? '',
      shift: Number.parseInt(form.elements.shift?.value ?? '0', 10) || 0,
      showKey: !!form.elements.showKey?.checked,
    };
  },

  validate(cfg) {
    if (!encipher(cfg.secret, cfg.shift).length) {
      return t('err.noLetters', 'Das Lösungswort braucht mindestens einen Buchstaben.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const numbers = encipher(cfg.secret, cfg.shift);
    const cells = numbers.map((n) => `<span class="pk-crypt-num">${n}</span>`).join('');
    const shift = Number(cfg.shift ?? 0);
    const key = cfg.showKey
      ? `<p class="pk-crypt-key">${t('crypttex.key', 'Schlüssel: A = {n}', { n: (shift % 26) + 1 })}</p>`
      : `<p class="pk-crypt-key">${t('crypttex.noKey', 'Der Schlüssel steht nicht auf dem Kryptex.')}</p>`;
    return `
      <div class="pk-crypt">
        <div class="pk-crypt-nums">${cells}</div>
        ${key}
        <input class="pk-crypt-input" type="text" name="answer" autocomplete="off"
               placeholder="${t('crypttex.placeholder', 'Lösungswort eingeben')}">
      </div>`;
  },

  check(cfg, root) {
    const given = root.querySelector('.pk-crypt-input')?.value ?? '';
    return sameAnswer(fold(given), fold(cfg.secret));
  },
};
