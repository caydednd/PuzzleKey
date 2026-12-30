import { esc, t, sameAnswer, keep, forget } from '../util.js';

/**
 * Every bracketed word of the GM's text becomes a gap. Writing the puzzle is
 * then the same as writing the text, which is what a GM wants at the table.
 */
export function parse(text) {
  const parts = [];
  const answers = [];
  const source = String(text ?? '');
  let last = 0;
  const pattern = /\[([^\][\n]*)\]/g;
  let hit = pattern.exec(source);
  while (hit) {
    parts.push({ kind: 'text', value: source.slice(last, hit.index) });
    parts.push({ kind: 'gap', value: hit[1].trim(), index: answers.length });
    answers.push(hit[1].trim());
    last = hit.index + hit[0].length;
    hit = pattern.exec(source);
  }
  parts.push({ kind: 'text', value: source.slice(last) });
  return { parts, answers };
}

export const ClozePuzzle = {
  type: 'cloze',
  label: () => t('type.cloze', 'Lückentext'),
  icon: 'fa-solid fa-pen-nib',

  defaults: () => ({
    text: 'Der [schnelle] braune Fuchs springt über den [faulen] Hund.',
    caseSensitive: false,
  }),

  configHtml(cfg) {
    const { answers } = parse(cfg.text);
    return `
      <div class="form-group stacked">
        <label>${t('cfg.clozeText', 'Text mit Lücken')}</label>
        <div class="form-fields">
          <textarea name="text" rows="5">${esc(cfg.text ?? '')}</textarea>
        </div>
        <p class="hint">${t('cfg.clozeTextHint', 'Alles in eckigen Klammern wird zur Lücke: Der [schnelle] braune Fuchs. Das Wort in den Klammern ist die Lösung.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.caseSensitive', 'Groß- und Kleinschreibung beachten')}</label>
        <div class="form-fields">
          <input type="checkbox" name="caseSensitive" ${cfg.caseSensitive ? 'checked' : ''}>
        </div>
        <p class="hint">${t('cfg.caseSensitiveHint', 'Normalerweise ist beides erlaubt, und Leerzeichen am Rand zählen nicht.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields">
          <code class="pk-preview">${esc(answers.join(' · ') || '—')}</code>
        </div>
        <p class="hint">${t('cfg.clozePreviewHint', '{n} Lücken.', { n: answers.length })}</p>
      </div>`;
  },

  readConfig(form) {
    return {
      text: form.elements.text?.value ?? '',
      caseSensitive: !!form.elements.caseSensitive?.checked,
    };
  },

  validate(cfg) {
    const { answers } = parse(cfg.text);
    if (!answers.length) {
      return t('err.noGaps', 'Der Text braucht mindestens eine Lücke in eckigen Klammern.');
    }
    if (answers.some((a) => !a)) {
      return t('err.emptyGap', 'Eine Lücke ist leer. In jede Klammer gehört das gesuchte Wort.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const { parts } = parse(cfg.text);
    const body = parts.map((part) => {
      if (part.kind === 'text') return esc(part.value);
      const room = Math.max(4, part.value.length + 2);
      return `<input class="pk-cloze-gap" type="text" size="${room}" data-gap="${part.index}"
                     autocomplete="off" aria-label="${t('cloze.gap', 'Lücke {n}', { n: part.index + 1 })}">`;
    }).join('');

    return `
      <div class="pk-cloze">
        <p class="pk-cloze-text">${body}</p>
      </div>`;
  },

  /** What is typed is kept, so a wrong answer costs one word, not the lot. */
  wire(root, app) {
    const held = keep(app, 'clozeGaps', () => ({}));
    for (const gap of root.querySelectorAll('.pk-cloze-gap')) {
      const key = gap.dataset.gap;
      if (held[key] !== undefined) gap.value = held[key];
      gap.addEventListener('input', () => { held[key] = gap.value; });
    }
  },

  reset(app) { forget(app, 'clozeGaps'); },

  check(cfg, root) {
    const { answers } = parse(cfg.text);
    const gaps = [...root.querySelectorAll('.pk-cloze-gap')];
    if (gaps.length !== answers.length) return false;
    return gaps.every((gap, i) => (cfg.caseSensitive
      ? gap.value.trim() === answers[i]
      : sameAnswer(gap.value, answers[i])));
  },
};
