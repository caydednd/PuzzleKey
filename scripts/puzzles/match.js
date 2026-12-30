import { esc, t, shuffled, keep, forget, lockOf } from '../util.js';

/** One pair per line, the two halves split by an equals sign. */
export function pairs(cfg) {
  return String(cfg?.pairs ?? '')
    .split('\n')
    .map((line) => line.split('='))
    .filter((parts) => parts.length >= 2)
    .map((parts) => ({
      left: parts[0].trim(),
      right: parts.slice(1).join('=').trim(),
    }))
    .filter((pair) => pair.left && pair.right);
}

/**
 * Two columns the players join up: a god to a symbol, a rune to a meaning.
 * Tapping one side and then the other draws the line; tapping a joined entry
 * again takes it back.
 */
export const MatchPuzzle = {
  type: 'match',
  label: () => t('type.match', 'Zuordnung'),
  icon: 'fa-solid fa-arrows-left-right',

  defaults: () => ({
    pairs: 'Sonne = Tag\nMond = Nacht\nFeuer = Asche\nWasser = Quelle',
  }),

  configHtml(cfg) {
    const found = pairs(cfg);
    return `
      <div class="form-group stacked">
        <label>${t('cfg.matchPairs', 'Paare')}</label>
        <div class="form-fields">
          <textarea name="pairs" rows="6">${esc(cfg.pairs ?? '')}</textarea>
        </div>
        <p class="hint">${t('cfg.matchPairsHint', 'Ein Paar je Zeile, die beiden Hälften mit einem Gleichheitszeichen trennen: Sonne = Tag.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields">
          <code class="pk-preview">${esc(found.map((p) => `${p.left} → ${p.right}`).join(' · ') || '—')}</code>
        </div>
        <p class="hint">${t('cfg.matchPreviewHint', '{n} Paare. Die rechte Spalte wird gemischt.', { n: found.length })}</p>
      </div>`;
  },

  readConfig(form) {
    return { pairs: form.elements.pairs?.value ?? '' };
  },

  validate(cfg) {
    const found = pairs(cfg);
    if (found.length < 2) {
      return t('err.matchPairs', 'Es braucht mindestens zwei Paare, je eins pro Zeile mit Gleichheitszeichen.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const found = pairs(cfg);
    const left = found.map((pair, i) => `
      <button type="button" class="pk-match-item" data-side="left" data-index="${i}">
        ${esc(pair.left)}
      </button>`).join('');
    // The right column is shuffled, but every entry keeps the index of the
    // pair it belongs to, so the answer is never in the order of the markup.
    const right = shuffled(found.map((pair, i) => ({ ...pair, i }))).map((pair) => `
      <button type="button" class="pk-match-item" data-side="right" data-index="${pair.i}">
        ${esc(pair.right)}
      </button>`).join('');

    return `
      <div class="pk-match">
        <p class="pk-match-hint">${t('match.hint', 'Erst links, dann rechts antippen. Ein zweiter Druck löst die Verbindung wieder.')}</p>
        <div class="pk-match-board">
          <svg class="pk-match-lines" aria-hidden="true"></svg>
          <div class="pk-match-column left">${left}</div>
          <div class="pk-match-column right">${right}</div>
        </div>
      </div>`;
  },

  wire(root, app) {
    const cfg = lockOf(app)?.config ?? {};
    const want = pairs(cfg).length;
    // left index -> right index, so the lines survive a wrong answer.
    const joined = keep(app, 'matchPairs', () => ({}),
      (held) => held && typeof held === 'object' && !Array.isArray(held));
    const board = root.querySelector('.pk-match-board');
    const lines = root.querySelector('.pk-match-lines');
    const items = [...root.querySelectorAll('.pk-match-item')];
    let picked = null;

    const at = (side, index) => items.find((item) => item.dataset.side === side && Number(item.dataset.index) === index);

    const draw = () => {
      if (!board || !lines) return;
      const frame = board.getBoundingClientRect();
      lines.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`);
      lines.innerHTML = Object.entries(joined).map(([from, to]) => {
        const a = at('left', Number(from));
        const b = at('right', Number(to));
        if (!a || !b) return '';
        const one = a.getBoundingClientRect();
        const two = b.getBoundingClientRect();
        return `<line x1="${one.right - frame.left}" y1="${one.top + one.height / 2 - frame.top}"
                      x2="${two.left - frame.left}" y2="${two.top + two.height / 2 - frame.top}"></line>`;
      }).join('');
    };

    const paint = () => {
      const taken = new Set(Object.values(joined).map(Number));
      for (const item of items) {
        const index = Number(item.dataset.index);
        const used = item.dataset.side === 'left'
          ? joined[index] !== undefined
          : taken.has(index);
        item.classList.toggle('joined', used);
        item.classList.toggle('picked', picked === item);
      }
      root.dataset.match = Object.entries(joined).map(([from, to]) => `${from}:${to}`).join(',');
      draw();
    };

    const release = (side, index) => {
      if (side === 'left') delete joined[index];
      else for (const [from, to] of Object.entries(joined)) if (Number(to) === index) delete joined[from];
    };

    for (const item of items) {
      item.addEventListener('click', () => {
        const side = item.dataset.side;
        const index = Number(item.dataset.index);
        const used = side === 'left'
          ? joined[index] !== undefined
          : Object.values(joined).map(Number).includes(index);

        if (used) {
          release(side, index);
          picked = null;
          paint();
          return;
        }
        if (!picked) {
          picked = item;
          paint();
          return;
        }
        if (picked.dataset.side === side) {
          picked = item;
          paint();
          return;
        }
        const leftItem = side === 'left' ? item : picked;
        const rightItem = side === 'left' ? picked : item;
        joined[Number(leftItem.dataset.index)] = Number(rightItem.dataset.index);
        picked = null;
        paint();
      });
    }

    // The lines are drawn from where the entries sit, which is only known once
    // the window has laid them out, and changes when it is resized.
    paint();
    requestAnimationFrame(draw);
    if (typeof ResizeObserver === 'function' && board) {
      const watch = new ResizeObserver(() => draw());
      watch.observe(board);
    }
    root.dataset.pairs = String(want);
  },

  reset(app) { forget(app, 'matchPairs'); },

  check(cfg, root) {
    const want = pairs(cfg).length;
    const given = String(root.dataset.match ?? '').split(',').filter(Boolean)
      .map((entry) => entry.split(':').map(Number));
    if (given.length !== want) return false;
    return given.every(([from, to]) => from === to);
  },
};
