import { t, clampInt, keep, forget, lockOf } from '../util.js';

function count(cfg) {
  return clampInt(cfg?.count, 2, 5, 3);
}

function steps(cfg) {
  return clampInt(cfg?.steps, 4, 16, 8);
}

/** Every ring starts turned away from the mark, so none of them is done. */
function spin(cfg) {
  const n = steps(cfg);
  return Array.from({ length: count(cfg) }, () => 1 + Math.floor(Math.random() * (n - 1)));
}

function angles(cfg, app) {
  const n = count(cfg);
  return keep(app, 'ringAngles', () => spin(cfg),
    (held) => Array.isArray(held) && held.length === n);
}

/**
 * Rings inside rings, each turned by its own pair of arrows. They are open
 * when every notch lines up under the pointer at the top.
 */
export const RingsPuzzle = {
  type: 'rings',
  label: () => t('type.rings', 'Ringe ausrichten'),
  icon: 'fa-solid fa-circle-notch',

  defaults: () => ({ count: 3, steps: 8 }),

  configHtml(cfg) {
    return `
      <div class="form-group">
        <label>${t('cfg.ringCount', 'Anzahl Ringe')}</label>
        <div class="form-fields">
          <input type="number" name="count" min="2" max="5" step="1" value="${count(cfg)}">
        </div>
        <p class="hint">${t('cfg.ringCountHint', 'Zwischen 2 und 5 Ringen.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.ringSteps', 'Rasten je Umdrehung')}</label>
        <div class="form-fields">
          <input type="number" name="steps" min="4" max="16" step="1" value="${steps(cfg)}">
        </div>
        <p class="hint">${t('cfg.ringStepsHint', 'Je mehr Rasten, desto länger dauert das Ausrichten. Acht ist ein guter Wert.')}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      count: clampInt(form.elements.count?.value, 2, 5, 3),
      steps: clampInt(form.elements.steps?.value, 4, 16, 8),
    };
  },

  validate() { return null; },

  puzzleHtml(cfg) {
    const n = count(cfg);
    const rings = Array.from({ length: n }, (_, i) => {
      // The outermost ring is the widest; each one inside loses a share.
      const span = 100 - (i * 100) / (n + 0.6);
      return `
        <div class="pk-ring" data-ring="${i}" style="width: ${span}%; height: ${span}%;">
          <span class="pk-ring-notch"></span>
        </div>`;
    }).join('');

    const controls = Array.from({ length: n }, (_, i) => `
      <div class="pk-ring-control" data-ring="${i}">
        <button type="button" class="pk-ring-step" data-step="-1"
                aria-label="${t('rings.left', 'Ring {n} nach links', { n: i + 1 })}">
          <i class="fa-solid fa-rotate-left"></i>
        </button>
        <span class="pk-ring-name">${t('rings.ring', 'Ring {n}', { n: i + 1 })}</span>
        <button type="button" class="pk-ring-step" data-step="1"
                aria-label="${t('rings.right', 'Ring {n} nach rechts', { n: i + 1 })}">
          <i class="fa-solid fa-rotate-right"></i>
        </button>
      </div>`).join('');

    return `
      <div class="pk-rings">
        <p class="pk-rings-hint">${t('rings.hint', 'Alle Kerben müssen unter dem Zeiger stehen.')}</p>
        <div class="pk-rings-stack">
          <span class="pk-rings-pointer"><i class="fa-solid fa-caret-down"></i></span>
          ${rings}
        </div>
        <div class="pk-rings-controls">${controls}</div>
      </div>`;
  },

  wire(root, app) {
    const cfg = lockOf(app)?.config ?? {};
    const n = steps(cfg);
    const at = angles(cfg, app);
    const rings = [...root.querySelectorAll('.pk-ring')];

    const paint = () => {
      rings.forEach((ring, i) => {
        const spot = ((at[i] ?? 0) % n + n) % n;
        ring.style.transform = `rotate(${(spot * 360) / n}deg)`;
        ring.classList.toggle('aligned', spot === 0);
      });
      root.dataset.rings = at.map((spot) => ((spot % n) + n) % n).join(',');
    };

    for (const button of root.querySelectorAll('.pk-ring-step')) {
      button.addEventListener('click', () => {
        const i = Number(button.closest('.pk-ring-control')?.dataset.ring);
        if (!Number.isInteger(i)) return;
        at[i] = (((at[i] ?? 0) + Number(button.dataset.step)) % n + n) % n;
        paint();
      });
    }

    paint();
  },

  reset(app) { forget(app, 'ringAngles'); },

  check(cfg, root) {
    const at = String(root.dataset.rings ?? '').split(',').filter((s) => s !== '');
    if (at.length !== count(cfg)) return false;
    return at.every((spot) => Number(spot) === 0);
  },
};
