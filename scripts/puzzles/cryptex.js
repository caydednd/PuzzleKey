import { esc, t, keep, forget, lockOf } from '../util.js';

const CHARSETS = {
  alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  num: '0123456789',
  alnum: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
};

/** How many rows of a drum the player sees at once. The middle one counts. */
const WINDOW = [
  { off: -2, cls: 'far' },
  { off: -1, cls: 'near' },
  { off: 0, cls: 'center' },
  { off: 1, cls: 'near' },
  { off: 2, cls: 'far' },
];

function charset(cfg) {
  return CHARSETS[cfg?.charset] ?? CHARSETS.alpha;
}

/** Fold umlauts and sharp s down to the plain alphabet. */
function fold(word) {
  return String(word ?? '')
    .toUpperCase()
    .replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE')
    .replace(/ß/gi, 'SS');
}

/** The solution as it has to stand on the drums: only characters a drum can show. */
export function solution(cfg) {
  const chars = charset(cfg);
  return fold(cfg?.secret).split('').filter((ch) => chars.includes(ch)).join('');
}

function wrap(index, length) {
  return ((index % length) + length) % length;
}

/**
 * A starting position for every drum. No drum starts on its own answer, so the
 * puzzle never opens with part of the word already standing in the window.
 */
function scramble(cfg) {
  const chars = charset(cfg);
  return solution(cfg).split('').map((ch) => {
    const target = chars.indexOf(ch);
    let at = Math.floor(Math.random() * chars.length);
    if (at === target) at = wrap(at + 1, chars.length);
    return at;
  });
}

/**
 * The window keeps its drums in the application, not in the DOM: a wrong
 * answer re-renders the dialog, and a player should not have to dial the whole
 * code again because of it.
 */
function positions(cfg, app) {
  const want = solution(cfg).length;
  return keep(app, 'cryptexDials', () => scramble(cfg),
    (held) => Array.isArray(held) && held.length === want);
}

/**
 * What the lamps say about one try, the way a round of Mastermind reads:
 * green where the character is right and in the right place, amber where it
 * belongs somewhere else in the word, dark where it does not belong at all.
 * A character that stands twice only lights amber as often as the word holds
 * it, so counting the lamps stays honest.
 */
export function lamps(cfg, code) {
  const want = solution(cfg).split('');
  const got = String(code ?? '').split('');
  const out = got.map(() => 'absent');
  const spare = {};

  got.forEach((ch, i) => {
    if (ch === want[i]) out[i] = 'exact';
    else if (want[i] !== undefined) spare[want[i]] = (spare[want[i]] ?? 0) + 1;
  });
  got.forEach((ch, i) => {
    if (out[i] === 'exact') return;
    if (spare[ch] > 0) {
      out[i] = 'present';
      spare[ch] -= 1;
    }
  });
  return out;
}

/**
 * Walzen-Kryptex: a row of drums the players turn until the right characters
 * stand between the two pointers. With the lamps switched on it answers every
 * wrong try the way Mastermind does, which turns the cryptex from guesswork
 * into something a group can reason its way through.
 */
export const CryptexPuzzle = {
  type: 'cryptex',
  label: () => t('type.cryptex', 'Kryptex'),
  icon: 'fa-solid fa-scroll',

  defaults: () => ({ secret: 'ROSE', charset: 'alpha', lamps: false }),

  configHtml(cfg) {
    const shown = solution(cfg);
    const options = [
      ['alpha', t('cfg.charsetAlpha', 'Buchstaben (A–Z)')],
      ['num', t('cfg.charsetNum', 'Zahlen (0–9)')],
      ['alnum', t('cfg.charsetAlnum', 'Buchstaben und Zahlen')],
    ].map(([value, text]) => `<option value="${value}" ${cfg.charset === value ? 'selected' : ''}>${esc(text)}</option>`).join('');
    return `
      <div class="form-group">
        <label>${t('cfg.secretWord', 'Lösungswort')}</label>
        <div class="form-fields">
          <input type="text" name="secret" value="${esc(cfg.secret ?? '')}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.secretWordHint', 'Umlaute werden zu AE, OE, UE, ß zu SS. Jedes Zeichen bekommt eine Walze.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.charset', 'Zeichensatz')}</label>
        <div class="form-fields"><select name="charset">${options}</select></div>
        <p class="hint">${t('cfg.charsetHint', 'Was auf den Walzen steht. Zeichen, die hier fehlen, fallen aus dem Lösungswort heraus.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.lamps', 'Rückmeldelichter')}</label>
        <div class="form-fields">
          <input type="checkbox" name="lamps" ${cfg.lamps ? 'checked' : ''}>
        </div>
        <p class="hint">${t('cfg.lampsHint', 'Nach jedem Fehlversuch zeigt jede Walze ein Licht: grün für richtiges Zeichen an richtiger Stelle, gelb für richtiges Zeichen an falscher Stelle, dunkel für ein Zeichen, das gar nicht vorkommt.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields">
          <code class="pk-preview">${esc(shown.split('').join(' ') || '—')}</code>
        </div>
        <p class="hint">${t('cfg.cryptexPreviewHint', '{n} Walzen.', { n: shown.length })}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      secret: form.elements.secret?.value ?? '',
      charset: form.elements.charset?.value ?? 'alpha',
      lamps: !!form.elements.lamps?.checked,
    };
  },

  validate(cfg) {
    const shown = solution(cfg);
    if (!shown.length) {
      return t('err.noCryptexChars', 'Das Lösungswort braucht mindestens ein Zeichen aus dem gewählten Zeichensatz.');
    }
    if (shown.length > 12) {
      return t('err.tooManyDials', 'Mehr als 12 Walzen passen nicht ins Fenster.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const count = solution(cfg).length;
    const lamp = cfg.lamps ? '<span class="pk-cryptex-lamp" data-state=""></span>' : '';
    const dials = Array.from({ length: count }, (_, i) => `
      <div class="pk-cryptex-dial" data-dial="${i}">
        ${lamp}
        <button type="button" class="pk-cryptex-step" data-step="-1"
                aria-label="${t('cryptex.up', 'Walze {n} nach oben', { n: i + 1 })}">
          <i class="fa-solid fa-caret-up"></i>
        </button>
        <div class="pk-cryptex-drum" tabindex="0" role="spinbutton"
             aria-label="${t('cryptex.dial', 'Walze {n}', { n: i + 1 })}">
          ${WINDOW.map((row) => `<span class="pk-cryptex-cell ${row.cls}"></span>`).join('')}
        </div>
        <button type="button" class="pk-cryptex-step" data-step="1"
                aria-label="${t('cryptex.down', 'Walze {n} nach unten', { n: i + 1 })}">
          <i class="fa-solid fa-caret-down"></i>
        </button>
      </div>`).join('');

    const legend = cfg.lamps ? `
      <ul class="pk-cryptex-legend">
        <li><span class="pk-cryptex-lamp" data-state="exact"></span> ${t('cryptex.lampExact', 'Richtiges Zeichen, richtige Stelle')}</li>
        <li><span class="pk-cryptex-lamp" data-state="present"></span> ${t('cryptex.lampPresent', 'Kommt vor, aber woanders')}</li>
        <li><span class="pk-cryptex-lamp" data-state="absent"></span> ${t('cryptex.lampAbsent', 'Kommt nicht vor')}</li>
      </ul>` : '';

    return `
      <div class="pk-cryptex">
        <p class="pk-cryptex-hint">${t('cryptex.hint', 'Dreht die Walzen, bis das Lösungswort zwischen den Pfeilen steht.')}</p>
        <div class="pk-cryptex-body">
          <div class="pk-cryptex-cap left"><i class="fa-solid fa-caret-right"></i></div>
          <div class="pk-cryptex-dials">${dials}</div>
          <div class="pk-cryptex-cap right"><i class="fa-solid fa-caret-left"></i></div>
        </div>
        ${legend}
      </div>`;
  },

  wire(root, app) {
    const cfg = lockOf(app)?.config ?? {};
    const chars = charset(cfg);
    const at = positions(cfg, app);
    const drums = [...root.querySelectorAll('.pk-cryptex-dial')];
    const shown = app?._pkState?.cryptexLamps ?? null;

    const paint = () => {
      drums.forEach((dial, i) => {
        const centre = wrap(at[i] ?? 0, chars.length);
        const cells = dial.querySelectorAll('.pk-cryptex-cell');
        WINDOW.forEach((row, k) => {
          if (cells[k]) cells[k].textContent = chars[wrap(centre + row.off, chars.length)];
        });
        dial.querySelector('.pk-cryptex-drum')?.setAttribute('aria-valuetext', chars[centre]);
      });
      root.dataset.code = at.map((i) => chars[wrap(i, chars.length)]).join('');
    };

    // The lamps belong to the try that earned them, so turning a drum puts
    // them out: a light next to a character nobody tried would be a lie.
    const douse = () => {
      if (app?._pkState) delete app._pkState.cryptexLamps;
      for (const light of root.querySelectorAll('.pk-cryptex-dial .pk-cryptex-lamp')) {
        light.dataset.state = '';
        light.removeAttribute('title');
      }
    };

    const step = (i, delta) => {
      at[i] = wrap((at[i] ?? 0) + delta, chars.length);
      douse();
      paint();
    };

    drums.forEach((dial, i) => {
      for (const button of dial.querySelectorAll('.pk-cryptex-step')) {
        button.addEventListener('click', () => step(i, Number(button.dataset.step)));
      }
      const drum = dial.querySelector('.pk-cryptex-drum');
      if (!drum) return;
      drum.addEventListener('wheel', (ev) => {
        ev.preventDefault();
        step(i, ev.deltaY > 0 ? 1 : -1);
      }, { passive: false });
      drum.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return;
        ev.preventDefault();
        step(i, ev.key === 'ArrowDown' ? 1 : -1);
      });
    });

    if (Array.isArray(shown)) {
      const words = {
        exact: t('cryptex.lampExact', 'Richtiges Zeichen, richtige Stelle'),
        present: t('cryptex.lampPresent', 'Kommt vor, aber woanders'),
        absent: t('cryptex.lampAbsent', 'Kommt nicht vor'),
      };
      drums.forEach((dial, i) => {
        const light = dial.querySelector('.pk-cryptex-lamp');
        if (!light || !shown[i]) return;
        light.dataset.state = shown[i];
        light.setAttribute('title', words[shown[i]] ?? '');
      });
    }

    paint();
  },

  /** The reset button turns the drums back to a fresh scramble. */
  reset(app) {
    forget(app, 'cryptexDials');
    forget(app, 'cryptexLamps');
  },

  check(cfg, root, app) {
    const code = String(root.dataset.code ?? '');
    const right = code === solution(cfg);
    if (!right && cfg.lamps && app) {
      if (!app._pkState) app._pkState = {};
      app._pkState.cryptexLamps = lamps(cfg, code);
    }
    return right;
  },
};
