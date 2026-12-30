import { esc, t, shuffled } from '../util.js';

/**
 * Image lock: a handful of pictures that have to be dragged into the right
 * slots. The GM's order is the solution; the pool is shuffled per player so
 * the starting layout is not itself a hint.
 */
export const ImagePuzzle = {
  type: 'image',
  label: () => t('type.image', 'Bilderrätsel'),
  icon: 'fa-solid fa-images',

  defaults: () => ({ images: [], slotLabels: [] }),

  configHtml(cfg) {
    const images = (cfg.images ?? []).join('\n');
    const slots = (cfg.slotLabels ?? []).join(', ');
    return `
      <div class="form-group">
        <label>${t('cfg.images', 'Bilder in der richtigen Reihenfolge')}</label>
        <div class="form-fields">
          <textarea name="images" rows="5" placeholder="icons/magic/symbols/rune-1.webp">${esc(images)}</textarea>
        </div>
        <p class="hint">${t('cfg.imagesHint', 'Ein Pfad pro Zeile, relativ zum Foundry-Datenverzeichnis. Die Reihenfolge hier ist die Lösung.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.slotLabels', 'Beschriftung der Felder')}</label>
        <div class="form-fields">
          <input type="text" name="slotLabels" value="${esc(slots)}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.slotLabelsHint', 'Optional, mit Komma getrennt. Leer lassen für eine schlichte Nummerierung.')}</p>
      </div>`;
  },

  readConfig(form) {
    const images = String(form.elements.images?.value ?? '')
      .split('\n').map((s) => s.trim()).filter(Boolean);
    const slotLabels = String(form.elements.slotLabels?.value ?? '')
      .split(',').map((s) => s.trim()).filter(Boolean);
    return { images, slotLabels };
  },

  validate(cfg) {
    if ((cfg.images ?? []).length < 2) {
      return t('err.imagesCount', 'Mindestens zwei Bilder angeben.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const images = cfg.images ?? [];
    const labels = cfg.slotLabels ?? [];
    const pool = shuffled(images.map((src, i) => ({ src, i })));

    const slots = images.map((_, i) => `
      <li class="pk-slot" data-slot="${i}">
        <span class="pk-slot-label">${esc(labels[i] ?? String(i + 1))}</span>
        <div class="pk-slot-drop" data-slot="${i}"></div>
      </li>`).join('');

    const tiles = pool.map(({ src, i }) => `
      <div class="pk-tile" draggable="true" data-answer="${i}">
        <img src="${esc(src)}" alt="">
      </div>`).join('');

    return `
      <div class="pk-image">
        <ol class="pk-slots">${slots}</ol>
        <div class="pk-pool" data-pool="1">${tiles}</div>
        <p class="pk-image-hint">${t('image.hint', 'Die Bilder in die Felder ziehen. Ein Bild zurück in die Ablage ziehen nimmt es wieder heraus.')}</p>
      </div>`;
  },

  wire(root) {
    let dragged = null;

    const place = (tile, target) => {
      if (!tile || !target) return;
      // A slot holds one tile: whatever sits there goes back to the pool.
      if (target.classList.contains('pk-slot-drop') && target.firstElementChild) {
        root.querySelector('.pk-pool')?.appendChild(target.firstElementChild);
      }
      target.appendChild(tile);
    };

    for (const tile of root.querySelectorAll('.pk-tile')) {
      tile.addEventListener('dragstart', (ev) => {
        dragged = tile;
        tile.classList.add('dragging');
        // Firefox refuses to start a drag without payload.
        ev.dataTransfer?.setData('text/plain', tile.dataset.answer ?? '');
        if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'move';
      });
      tile.addEventListener('dragend', () => {
        tile.classList.remove('dragging');
        dragged = null;
      });
      // Tap to place, for anyone not using a mouse.
      tile.addEventListener('click', () => {
        if (tile.parentElement?.classList.contains('pk-slot-drop')) {
          root.querySelector('.pk-pool')?.appendChild(tile);
          return;
        }
        const free = root.querySelector('.pk-slot-drop:empty');
        if (free) place(tile, free);
      });
    }

    const targets = [...root.querySelectorAll('.pk-slot-drop'), root.querySelector('.pk-pool')]
      .filter(Boolean);
    for (const target of targets) {
      target.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
        target.classList.add('over');
      });
      target.addEventListener('dragleave', () => target.classList.remove('over'));
      target.addEventListener('drop', (ev) => {
        ev.preventDefault();
        target.classList.remove('over');
        place(dragged, target);
      });
    }
  },

  check(cfg, root) {
    const slots = [...root.querySelectorAll('.pk-slot-drop')];
    return slots.every((slot, i) => {
      const tile = slot.firstElementChild;
      return tile && Number(tile.dataset.answer) === i;
    });
  },
};
