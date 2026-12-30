import { esc, t } from '../util.js';

/**
 * The symbols a keypad can show. The key is what gets stored, the words are
 * what a GM may type, in German or English, so nobody has to look up an id.
 */
export const SYMBOLS = [
  { key: 'sun', icon: 'fa-solid fa-sun', words: ['sonne', 'sun'] },
  { key: 'moon', icon: 'fa-solid fa-moon', words: ['mond', 'moon'] },
  { key: 'star', icon: 'fa-solid fa-star', words: ['stern', 'star'] },
  { key: 'key', icon: 'fa-solid fa-key', words: ['schluessel', 'schlüssel', 'key'] },
  { key: 'crown', icon: 'fa-solid fa-crown', words: ['krone', 'crown'] },
  { key: 'eye', icon: 'fa-solid fa-eye', words: ['auge', 'eye'] },
  { key: 'skull', icon: 'fa-solid fa-skull', words: ['totenkopf', 'schaedel', 'schädel', 'skull'] },
  { key: 'flame', icon: 'fa-solid fa-fire', words: ['flamme', 'feuer', 'flame', 'fire'] },
  { key: 'drop', icon: 'fa-solid fa-droplet', words: ['tropfen', 'wasser', 'drop', 'water'] },
  { key: 'leaf', icon: 'fa-solid fa-leaf', words: ['blatt', 'leaf'] },
  { key: 'bolt', icon: 'fa-solid fa-bolt', words: ['blitz', 'bolt'] },
  { key: 'heart', icon: 'fa-solid fa-heart', words: ['herz', 'heart'] },
];

const BY_WORD = new Map();
for (const symbol of SYMBOLS) {
  BY_WORD.set(symbol.key, symbol);
  for (const word of symbol.words) BY_WORD.set(word, symbol);
}

function find(word) {
  return BY_WORD.get(String(word ?? '').trim().toLowerCase()) ?? null;
}

function words(value) {
  return String(value ?? '').split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
}

/** The GM's code as a list of symbol keys; anything unknown drops out. */
export function sequence(cfg) {
  return words(cfg?.secret).map(find).filter(Boolean).map((s) => s.key);
}

/** Which symbols the keypad offers: the GM's choice, or all of them. */
export function pad(cfg) {
  const chosen = words(cfg?.pad).map(find).filter(Boolean).map((s) => s.key);
  const keys = chosen.length ? chosen : SYMBOLS.map((s) => s.key);
  // Every symbol of the code has to be on the pad, or it cannot be entered.
  for (const key of sequence(cfg)) if (!keys.includes(key)) keys.push(key);
  return [...new Set(keys)];
}

function label(key) {
  return t(`symbol.${key}`, key);
}

function iconOf(key) {
  return SYMBOLS.find((s) => s.key === key)?.icon ?? 'fa-solid fa-question';
}

/**
 * A keypad of arcane symbols. The players press them in the right order; the
 * row above the pad shows what they have pressed so far.
 */
export const SymbolsPuzzle = {
  type: 'symbols',
  label: () => t('type.symbols', 'Symbol-Tastenfeld'),
  icon: 'fa-solid fa-star-of-life',

  defaults: () => ({ secret: 'Sonne Mond Schlüssel Krone', pad: '' }),

  configHtml(cfg) {
    const known = SYMBOLS.map((s) => label(s.key)).join(', ');
    const code = sequence(cfg);
    const preview = code.map((key) => `<i class="${iconOf(key)}"></i>`).join(' ');
    return `
      <div class="form-group">
        <label>${t('cfg.symbolCode', 'Reihenfolge der Symbole')}</label>
        <div class="form-fields">
          <input type="text" name="secret" value="${esc(cfg.secret ?? '')}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.symbolCodeHint', 'Namen mit Leerzeichen oder Komma trennen. Zur Auswahl stehen: {list}', { list: known })}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.symbolPad', 'Symbole auf dem Feld')}</label>
        <div class="form-fields">
          <input type="text" name="pad" value="${esc(cfg.pad ?? '')}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.symbolPadHint', 'Leer lassen für alle zwölf. Sonst nur diese, die Symbole der Lösung kommen immer dazu.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields"><span class="pk-preview pk-symbol-preview">${preview || '—'}</span></div>
        <p class="hint">${t('cfg.symbolPreviewHint', '{n} Symbole in der Lösung.', { n: code.length })}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      secret: form.elements.secret?.value ?? '',
      pad: form.elements.pad?.value ?? '',
    };
  },

  validate(cfg) {
    const given = words(cfg?.secret);
    const unknown = given.filter((word) => !find(word));
    if (unknown.length) {
      return t('err.unknownSymbol', 'Unbekanntes Symbol: {name}', { name: unknown[0] });
    }
    if (!given.length) {
      return t('err.noSymbols', 'Bitte mindestens ein Symbol als Lösung angeben.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const keys = pad(cfg);
    const length = sequence(cfg).length;
    const buttons = keys.map((key) => `
      <button type="button" class="pk-symbol" data-symbol="${esc(key)}"
              title="${esc(label(key))}" aria-label="${esc(label(key))}">
        <i class="${iconOf(key)}"></i>
      </button>`).join('');
    const slots = Array.from({ length }, () => '<span class="pk-symbol-slot"></span>').join('');

    return `
      <div class="pk-symbols">
        <p class="pk-symbols-hint">${t('symbols.hint', 'Die Symbole in der richtigen Reihenfolge antippen. Der letzte Eintrag lässt sich zurücknehmen.')}</p>
        <div class="pk-symbol-display">${slots}</div>
        <div class="pk-symbol-pad">${buttons}</div>
        <button type="button" class="pk-symbol-undo">
          <i class="fa-solid fa-delete-left"></i> ${t('symbols.undo', 'Zurücknehmen')}
        </button>
      </div>`;
  },

  /** The entered code lives on the element: a redraw clears the keypad. */
  wire(root) {
    const slots = [...root.querySelectorAll('.pk-symbol-slot')];
    const pressed = [];

    const paint = () => {
      slots.forEach((slot, i) => {
        const key = pressed[i];
        slot.innerHTML = key ? `<i class="${iconOf(key)}"></i>` : '';
        slot.classList.toggle('filled', !!key);
      });
      root.dataset.symbols = pressed.join(',');
    };

    for (const button of root.querySelectorAll('.pk-symbol')) {
      button.addEventListener('click', () => {
        if (pressed.length >= slots.length) return;
        pressed.push(button.dataset.symbol);
        paint();
      });
    }
    root.querySelector('.pk-symbol-undo')?.addEventListener('click', () => {
      pressed.pop();
      paint();
    });

    paint();
  },

  check(cfg, root) {
    const given = String(root.dataset.symbols ?? '').split(',').filter(Boolean);
    const want = sequence(cfg);
    return given.length === want.length && given.every((key, i) => key === want[i]);
  },
};
