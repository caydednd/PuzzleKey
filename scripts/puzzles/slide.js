import { esc, t, clampInt, keep, forget, lockOf } from '../util.js';

function size(cfg) {
  return clampInt(cfg?.size, 3, 4, 3);
}

/** The solved board: tiles in order, the gap (0) last. */
function solved(n) {
  return [...Array.from({ length: n * n - 1 }, (_, i) => i + 1), 0];
}

function neighbours(index, n) {
  const row = Math.floor(index / n);
  const column = index % n;
  const out = [];
  if (row > 0) out.push(index - n);
  if (row < n - 1) out.push(index + n);
  if (column > 0) out.push(index - 1);
  if (column < n - 1) out.push(index + 1);
  return out;
}

/**
 * Shuffled by walking the gap at random from the solved board. Half of all
 * arrangements of a sliding puzzle cannot be solved at all, and a board dealt
 * out at random lands in that half as often as not; moving the gap can only
 * ever reach the solvable half, so this way every puzzle has a way out.
 */
export function shuffle(n, steps = 0) {
  const board = solved(n);
  let gap = board.indexOf(0);
  let last = -1;
  const walk = steps || n * n * 12;
  for (let i = 0; i < walk; i += 1) {
    const options = neighbours(gap, n).filter((spot) => spot !== last);
    const pick = options[Math.floor(Math.random() * options.length)];
    board[gap] = board[pick];
    board[pick] = 0;
    last = gap;
    gap = pick;
  }
  // A shuffle that happens to come out solved would open by itself.
  if (board.every((tile, i) => tile === solved(n)[i])) return shuffle(n, walk);
  return board;
}

function board(cfg, app) {
  const n = size(cfg);
  return keep(app, 'slideBoard', () => shuffle(n),
    (held) => Array.isArray(held) && held.length === n * n);
}

/**
 * The old wooden slide puzzle: one empty space, and tiles that can only move
 * into it. Either a picture cut into tiles, or plain numbers.
 */
export const SlidePuzzle = {
  type: 'slide',
  label: () => t('type.slide', 'Schiebepuzzle'),
  icon: 'fa-solid fa-table-cells-large',

  defaults: () => ({ image: '', size: 3 }),

  configHtml(cfg) {
    return `
      <div class="form-group">
        <label>${t('cfg.image', 'Bild')}</label>
        <div class="form-fields">
          <input type="text" name="image" value="${esc(cfg.image ?? '')}" autocomplete="off"
                 placeholder="icons/magic/symbols/runes-carved-stone-blue.webp">
          <button type="button" data-pk-pick="image" aria-label="${t('cfg.pick', 'Bild wählen')}">
            <i class="fa-solid fa-file-image"></i>
          </button>
        </div>
        <p class="hint">${t('cfg.slideImageHint', 'Ohne Bild bekommen die Kacheln Zahlen, die in die richtige Reihenfolge gebracht werden müssen.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.gridSize', 'Kacheln je Seite')}</label>
        <div class="form-fields">
          <input type="number" name="size" min="3" max="4" step="1" value="${size(cfg)}">
        </div>
        <p class="hint">${t('cfg.slideSizeHint', 'Drei mal drei dauert ein paar Minuten, vier mal vier deutlich länger.')}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      image: form.elements.image?.value ?? '',
      size: clampInt(form.elements.size?.value, 3, 4, 3),
    };
  },

  validate() { return null; },

  puzzleHtml(cfg) {
    const n = size(cfg);
    const cells = Array.from({ length: n * n }, (_, i) => `
      <button type="button" class="pk-slide-cell" data-cell="${i}"></button>`).join('');

    return `
      <div class="pk-slide" data-size="${n}" data-image="${esc(String(cfg.image ?? '').trim())}">
        <p class="pk-slide-hint">${t('slide.hint', 'Eine Kachel neben der Lücke antippen, um sie dorthin zu schieben.')}</p>
        <div class="pk-slide-grid" style="grid-template-columns: repeat(${n}, 1fr);">${cells}</div>
      </div>`;
  },

  wire(root, app) {
    const cfg = lockOf(app)?.config ?? {};
    const n = size(cfg);
    const picture = String(cfg.image ?? '').trim();
    const state = board(cfg, app);
    const cells = [...root.querySelectorAll('.pk-slide-cell')];

    const paint = () => {
      cells.forEach((cell, spot) => {
        const tile = state[spot] ?? 0;
        cell.classList.toggle('gap', tile === 0);
        cell.disabled = tile === 0;
        if (tile === 0) {
          cell.style.backgroundImage = '';
          cell.textContent = '';
          cell.setAttribute('aria-label', t('slide.gap', 'Lücke'));
          return;
        }
        // Tile 1 belongs top left, so its slice of the picture is the one at
        // the place it has to reach, not the place it happens to sit in.
        const home = tile - 1;
        const row = Math.floor(home / n);
        const column = home % n;
        if (picture) {
          cell.style.backgroundImage = `url('${picture}')`;
          cell.style.backgroundSize = `${n * 100}% ${n * 100}%`;
          cell.style.backgroundPosition = `${(column * 100) / (n - 1)}% ${(row * 100) / (n - 1)}%`;
          cell.textContent = '';
        } else {
          cell.textContent = String(tile);
        }
        cell.setAttribute('aria-label', t('slide.tile', 'Kachel {n}', { n: tile }));
      });
      root.dataset.board = state.join(',');
    };

    cells.forEach((cell, spot) => {
      cell.addEventListener('click', () => {
        const gap = state.indexOf(0);
        if (!neighbours(spot, n).includes(gap)) return;
        state[gap] = state[spot];
        state[spot] = 0;
        paint();
      });
    });

    paint();
  },

  reset(app) { forget(app, 'slideBoard'); },

  check(cfg, root) {
    const n = size(cfg);
    const state = String(root.dataset.board ?? '').split(',').filter((s) => s !== '').map(Number);
    const want = solved(n);
    return state.length === want.length && state.every((tile, i) => tile === want[i]);
  },
};
