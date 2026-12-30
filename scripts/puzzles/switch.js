import { esc, t } from '../util.js';

/**
 * Switch lock: a row of levers that must be thrown in a given order.
 * The order is the secret; the labels are only flavour.
 */
export const SwitchPuzzle = {
  type: 'switch',
  label: () => t('type.switch', 'Schalter-Rätsel'),
  icon: 'fa-solid fa-toggle-on',

  defaults: () => ({
    labels: ['Löwe', 'Adler', 'Schlange', 'Hirsch'],
    order: [1, 2, 3, 4],
  }),

  configHtml(cfg) {
    const labels = (cfg.labels ?? []).join(', ');
    const order = (cfg.order ?? []).join(', ');
    return `
      <div class="form-group">
        <label>${t('cfg.switchLabels', 'Beschriftung der Schalter')}</label>
        <div class="form-fields">
          <input type="text" name="labels" value="${esc(labels)}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.switchLabelsHint', 'Mit Komma getrennt, in der Reihenfolge, in der sie angezeigt werden.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.switchOrder', 'Richtige Reihenfolge')}</label>
        <div class="form-fields">
          <input type="text" name="order" value="${esc(order)}" autocomplete="off">
        </div>
        <p class="hint">${t('cfg.switchOrderHint', 'Positionsnummern, mit Komma getrennt. 1 ist der erste Schalter oben. Beispiel: 3, 1, 4, 2')}</p>
      </div>`;
  },

  readConfig(form) {
    const labels = String(form.elements.labels?.value ?? '')
      .split(',').map((s) => s.trim()).filter(Boolean);
    const order = String(form.elements.order?.value ?? '')
      .split(',').map((s) => Number.parseInt(s.trim(), 10)).filter((n) => Number.isInteger(n));
    return { labels, order };
  },

  validate(cfg) {
    const labels = cfg.labels ?? [];
    const order = cfg.order ?? [];
    if (labels.length < 2) {
      return t('err.switchLabels', 'Mindestens zwei Schalter angeben.');
    }
    if (!order.length) {
      return t('err.switchOrderEmpty', 'Bitte die richtige Reihenfolge angeben.');
    }
    const bad = order.find((n) => n < 1 || n > labels.length);
    if (bad !== undefined) {
      return t('err.switchOrderRange', 'Die Reihenfolge nennt Schalter {n}, den es nicht gibt.', { n: bad });
    }
    if (new Set(order).size !== order.length) {
      return t('err.switchOrderDup', 'In der Reihenfolge steht ein Schalter doppelt.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const rows = (cfg.labels ?? []).map((label, i) => `
      <li class="pk-switch-row" data-index="${i + 1}">
        <button type="button" class="pk-switch" data-index="${i + 1}" aria-pressed="false">
          <i class="fa-solid fa-toggle-off"></i>
          <span class="pk-switch-label">${esc(label)}</span>
          <span class="pk-switch-pos"></span>
        </button>
      </li>`).join('');
    return `
      <ol class="pk-switches">${rows}</ol>
      <p class="pk-switch-hint">${t('switch.hint', 'Die Schalter in der richtigen Reihenfolge betätigen. Noch einmal klicken nimmt einen Schalter zurück.')}</p>`;
  },

  /** The sequence lives on the element, so a redraw of the dialog resets it. */
  wire(root) {
    const pressed = [];
    const paint = () => {
      for (const btn of root.querySelectorAll('.pk-switch')) {
        const idx = Number(btn.dataset.index);
        const at = pressed.indexOf(idx);
        const on = at >= 0;
        btn.setAttribute('aria-pressed', String(on));
        btn.classList.toggle('on', on);
        btn.querySelector('i').className = on ? 'fa-solid fa-toggle-on' : 'fa-solid fa-toggle-off';
        btn.querySelector('.pk-switch-pos').textContent = on ? String(at + 1) : '';
      }
      root.dataset.sequence = pressed.join(',');
    };
    for (const btn of root.querySelectorAll('.pk-switch')) {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.index);
        const at = pressed.indexOf(idx);
        if (at >= 0) pressed.splice(at, 1);
        else pressed.push(idx);
        paint();
      });
    }
    paint();
  },

  check(cfg, root) {
    const given = String(root.dataset.sequence ?? '')
      .split(',').filter(Boolean).map(Number);
    const want = cfg.order ?? [];
    return given.length === want.length && given.every((n, i) => n === want[i]);
  },
};
