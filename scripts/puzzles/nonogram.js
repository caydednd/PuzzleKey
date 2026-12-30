import { esc, t, keep, forget, lockOf } from '../util.js';

/** The GM paints the picture as lines of # for filled and . for empty. */
export function grid(cfg) {
  const rows = String(cfg?.pattern ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => [...line].map((ch) => (ch === '#' || ch === 'X' || ch === 'x' || ch === '1')));
  const width = rows.reduce((most, row) => Math.max(most, row.length), 0);
  // A short line counts as empty to the right, so the grid stays rectangular.
  return rows.map((row) => Array.from({ length: width }, (_, i) => row[i] === true));
}

/** The numbers beside a line: how long each run of filled cells is. */
export function runs(cells) {
  const out = [];
  let run = 0;
  for (const filled of cells) {
    if (filled) run += 1;
    else if (run) { out.push(run); run = 0; }
  }
  if (run) out.push(run);
  return out.length ? out : [0];
}

function column(rows, i) {
  return rows.map((row) => row[i] === true);
}

/**
 * A logic grid: the numbers say how the filled cells of each line are
 * grouped, and the players work out which cells those are. A cell steps from
 * empty to filled to crossed out, the way players mark one off by hand.
 */
export const NonogramPuzzle = {
  type: 'nonogram',
  label: () => t('type.nonogram', 'Logik-Raster'),
  icon: 'fa-solid fa-border-all',

  defaults: () => ({
    pattern: '..#..\n.###.\n#####\n.###.\n..#..',
  }),

  configHtml(cfg) {
    const rows = grid(cfg);
    const filled = rows.reduce((sum, row) => sum + row.filter(Boolean).length, 0);
    return `
      <div class="form-group stacked">
        <label>${t('cfg.nonoPattern', 'Muster')}</label>
        <div class="form-fields">
          <textarea name="pattern" rows="7" spellcheck="false">${esc(cfg.pattern ?? '')}</textarea>
        </div>
        <p class="hint">${t('cfg.nonoPatternHint', 'Eine Zeile je Rasterzeile: # für eine gefüllte Zelle, Punkt für eine leere. Höchstens 10 mal 10.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields">
          <code class="pk-preview">${rows.length ? `${rows[0].length} × ${rows.length}` : '—'}</code>
        </div>
        <p class="hint">${t('cfg.nonoPreviewHint', '{n} gefüllte Zellen.', { n: filled })}</p>
      </div>`;
  },

  readConfig(form) {
    return { pattern: form.elements.pattern?.value ?? '' };
  },

  validate(cfg) {
    const rows = grid(cfg);
    if (!rows.length || !rows[0].length) {
      return t('err.nonoEmpty', 'Das Muster braucht mindestens eine Zeile.');
    }
    if (rows.length > 10 || rows[0].length > 10) {
      return t('err.nonoBig', 'Mehr als 10 mal 10 Zellen passen nicht ins Fenster.');
    }
    if (!rows.some((row) => row.includes(true))) {
      return t('err.nonoBlank', 'Im Muster ist keine einzige Zelle gefüllt.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const rows = grid(cfg);
    const height = rows.length;
    const width = rows[0]?.length ?? 0;

    const top = Array.from({ length: width }, (_, i) => `
      <div class="pk-nono-clue column">${runs(column(rows, i)).join('<br>')}</div>`).join('');
    const body = rows.map((row, r) => `
      <div class="pk-nono-clue row">${runs(row).join(' ')}</div>
      ${row.map((_, c) => `<button type="button" class="pk-nono-cell" data-row="${r}" data-column="${c}"
                aria-label="${t('nonogram.cell', 'Zeile {r}, Spalte {c}', { r: r + 1, c: c + 1 })}"></button>`).join('')}`).join('');

    return `
      <div class="pk-nono" data-width="${width}" data-height="${height}">
        <p class="pk-nono-hint">${t('nonogram.hint', 'Die Zahlen sagen, wie viele Zellen am Stück gefüllt sind. Erster Klick füllt, zweiter streicht durch, dritter leert.')}</p>
        <div class="pk-nono-grid" style="grid-template-columns: auto repeat(${width}, 1fr);">
          <div class="pk-nono-corner"></div>
          ${top}
          ${body}
        </div>
      </div>`;
  },

  wire(root, app) {
    const cfg = lockOf(app)?.config ?? {};
    const rows = grid(cfg);
    const height = rows.length;
    const width = rows[0]?.length ?? 0;
    // 0 empty, 1 filled, 2 crossed out. Crossed out counts as empty.
    const marks = keep(app, 'nonoCells', () => Array.from({ length: height * width }, () => 0),
      (held) => Array.isArray(held) && held.length === height * width);
    const cells = [...root.querySelectorAll('.pk-nono-cell')];

    const paint = () => {
      cells.forEach((cell) => {
        const index = Number(cell.dataset.row) * width + Number(cell.dataset.column);
        const mark = marks[index] ?? 0;
        cell.classList.toggle('filled', mark === 1);
        cell.classList.toggle('crossed', mark === 2);
        cell.innerHTML = mark === 2 ? '<i class="fa-solid fa-xmark"></i>' : '';
        cell.setAttribute('aria-pressed', String(mark === 1));
      });
      root.dataset.cells = marks.join('');
    };

    for (const cell of cells) {
      cell.addEventListener('click', () => {
        const index = Number(cell.dataset.row) * width + Number(cell.dataset.column);
        marks[index] = ((marks[index] ?? 0) + 1) % 3;
        paint();
      });
    }

    paint();
  },

  reset(app) { forget(app, 'nonoCells'); },

  check(cfg, root) {
    const rows = grid(cfg);
    const width = rows[0]?.length ?? 0;
    const marks = String(root.dataset.cells ?? '');
    if (marks.length !== rows.length * width) return false;
    return rows.every((row, r) => row.every((want, c) => (marks[r * width + c] === '1') === want));
  },
};
