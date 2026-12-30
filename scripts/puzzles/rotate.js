import { esc, t, clampInt, keep, forget, lockOf } from '../util.js';

/** A tile is upright at 0, and the picture is whole when all of them are. */
const TURN = 90;

function size(cfg) {
  return clampInt(cfg?.size, 2, 5, 3);
}

/** A starting turn for every tile, and never a picture that is already whole. */
function twist(count) {
  const angles = Array.from({ length: count }, () => (1 + Math.floor(Math.random() * 3)) * TURN);
  if (angles.every((a) => a % 360 === 0)) angles[0] = TURN;
  return angles;
}

function angles(cfg, app) {
  const count = size(cfg) ** 2;
  return keep(app, 'rotateAngles', () => twist(count),
    (held) => Array.isArray(held) && held.length === count);
}

/**
 * A picture cut into tiles, each of which the players turn by a quarter until
 * the whole picture stands upright again.
 */
export const RotatePuzzle = {
  type: 'rotate',
  label: () => t('type.rotate', 'Bildkachel drehen'),
  icon: 'fa-solid fa-rotate',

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
        <p class="hint">${t('cfg.rotateImageHint', 'Ein möglichst quadratisches Bild. Ohne Bild bekommen die Kacheln Pfeile, die alle nach oben zeigen müssen.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.gridSize', 'Kacheln je Seite')}</label>
        <div class="form-fields">
          <input type="number" name="size" min="2" max="5" step="1" value="${size(cfg)}">
        </div>
        <p class="hint">${t('cfg.gridSizeHint', 'Zwischen 2 und 5. Drei mal drei ist ein guter Anfang.')}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      image: form.elements.image?.value ?? '',
      size: clampInt(form.elements.size?.value, 2, 5, 3),
    };
  },

  validate() { return null; },

  puzzleHtml(cfg) {
    const n = size(cfg);
    const picture = String(cfg.image ?? '').trim();
    const tiles = Array.from({ length: n * n }, (_, i) => {
      const row = Math.floor(i / n);
      const column = i % n;
      const face = picture
        ? `background-image: url('${esc(picture)}'); background-size: ${n * 100}% ${n * 100}%;
           background-position: ${n === 1 ? 0 : (column * 100) / (n - 1)}% ${n === 1 ? 0 : (row * 100) / (n - 1)}%;`
        : '';
      const mark = picture ? '' : '<i class="fa-solid fa-arrow-up"></i>';
      return `
        <button type="button" class="pk-rotate-tile ${picture ? 'has-image' : ''}" data-tile="${i}"
                style="${face}" aria-label="${t('rotate.tile', 'Kachel {n}', { n: i + 1 })}">
          <span class="pk-rotate-face">${mark}</span>
        </button>`;
    }).join('');

    return `
      <div class="pk-rotate">
        <p class="pk-rotate-hint">${t('rotate.hint', 'Jeder Klick dreht eine Kachel um eine Vierteldrehung. Das Bild muss wieder zusammenpassen.')}</p>
        <div class="pk-rotate-grid" style="grid-template-columns: repeat(${n}, 1fr);">${tiles}</div>
      </div>`;
  },

  wire(root, app) {
    const cfg = lockOf(app)?.config ?? {};
    const at = angles(cfg, app);
    const tiles = [...root.querySelectorAll('.pk-rotate-tile')];

    const paint = () => {
      tiles.forEach((tile, i) => {
        const turn = at[i] ?? 0;
        const face = tile.querySelector('.pk-rotate-face');
        // With a picture the tile itself turns; without one only the arrow
        // does, so the frame keeps sitting square in the grid.
        if (tile.classList.contains('has-image')) tile.style.transform = `rotate(${turn}deg)`;
        else if (face) face.style.transform = `rotate(${turn}deg)`;
        tile.classList.toggle('upright', turn % 360 === 0);
      });
      root.dataset.angles = at.join(',');
    };

    tiles.forEach((tile, i) => {
      tile.addEventListener('click', () => {
        at[i] = ((at[i] ?? 0) + TURN) % 360;
        paint();
      });
    });

    paint();
  },

  reset(app) { forget(app, 'rotateAngles'); },

  check(cfg, root) {
    const at = String(root.dataset.angles ?? '').split(',').filter((s) => s !== '');
    if (at.length !== size(cfg) ** 2) return false;
    return at.every((value) => Number(value) % 360 === 0);
  },
};
