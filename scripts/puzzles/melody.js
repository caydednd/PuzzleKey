import { esc, t } from '../util.js';

/** One octave, named the way the keys are labelled. */
export const NOTES = {
  C: 261.63,
  D: 293.66,
  E: 329.63,
  F: 349.23,
  G: 392.00,
  A: 440.00,
  B: 493.88,
};

export const KEYS = Object.keys(NOTES);

/** The notes of the answer, written as letters with anything else dropped. */
export function melody(cfg) {
  return String(cfg?.secret ?? '')
    .toUpperCase()
    .split(/[^A-G]+/)
    .filter((note) => KEYS.includes(note));
}

/**
 * A row of chimes. The players play the melody they were told; every note
 * also shows up in writing, so a table with the sound off can still solve it.
 */
export const MelodyPuzzle = {
  type: 'melody',
  label: () => t('type.melody', 'Melodie'),
  icon: 'fa-solid fa-music',

  defaults: () => ({ secret: 'D F C A' }),

  configHtml(cfg) {
    const notes = melody(cfg);
    return `
      <div class="form-group">
        <label>${t('cfg.melody', 'Melodie')}</label>
        <div class="form-fields">
          <input type="text" name="secret" value="${esc(cfg.secret ?? '')}">
        </div>
        <p class="hint">${t('cfg.melodyHint', 'Die Töne C bis B, durch Leerzeichen getrennt: D F C A.')}</p>
      </div>
      <div class="form-group">
        <label>${t('cfg.preview', 'Vorschau')}</label>
        <div class="form-fields">
          <code class="pk-preview">${esc(notes.join(' ') || '—')}</code>
        </div>
        <p class="hint">${t('cfg.melodyPreviewHint', '{n} Töne. Die Spieler sehen jeden gespielten Ton auch als Buchstaben, falls der Ton stumm bleibt.', { n: notes.length })}</p>
      </div>`;
  },

  readConfig(form) {
    return { secret: form.elements.secret?.value ?? '' };
  },

  validate(cfg) {
    const notes = melody(cfg);
    if (!notes.length) {
      return t('err.noNotes', 'Die Melodie braucht mindestens einen Ton zwischen C und B.');
    }
    if (notes.length > 12) {
      return t('err.longMelody', 'Mehr als zwölf Töne sind kaum zu merken.');
    }
    return null;
  },

  puzzleHtml(cfg) {
    const notes = melody(cfg);
    const slots = notes.map(() => '<span class="pk-melody-slot"></span>').join('');
    const keys = KEYS.map((note) => `
      <button type="button" class="pk-melody-key" data-note="${note}">
        <span class="pk-melody-label">${note}</span>
      </button>`).join('');

    return `
      <div class="pk-melody">
        <p class="pk-melody-hint">${t('melody.hint', 'Spielt die Melodie auf den Klangstäben. Jeder Ton erscheint auch als Buchstabe.')}</p>
        <div class="pk-melody-display">${slots}</div>
        <div class="pk-melody-keys">${keys}</div>
        <button type="button" class="pk-melody-undo">
          <i class="fa-solid fa-delete-left"></i> ${t('melody.undo', 'Letzten Ton zurücknehmen')}
        </button>
      </div>`;
  },

  wire(root) {
    const slots = [...root.querySelectorAll('.pk-melody-slot')];
    const played = [];
    let sound = null;

    /** One chime. Browsers that block audio simply stay quiet. */
    const chime = (note) => {
      try {
        const Audio = window.AudioContext ?? window.webkitAudioContext;
        if (!Audio) return;
        if (!sound) sound = new Audio();
        if (sound.state === 'suspended') sound.resume();
        const tone = sound.createOscillator();
        const level = sound.createGain();
        tone.type = 'triangle';
        tone.frequency.value = NOTES[note] ?? 440;
        level.gain.setValueAtTime(0.0001, sound.currentTime);
        level.gain.exponentialRampToValueAtTime(0.18, sound.currentTime + 0.02);
        level.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + 0.45);
        tone.connect(level).connect(sound.destination);
        tone.start();
        tone.stop(sound.currentTime + 0.5);
      } catch (err) {
        // No sound here; the letters above the keys carry the puzzle.
      }
    };

    const paint = () => {
      slots.forEach((slot, i) => {
        slot.textContent = played[i] ?? '';
        slot.classList.toggle('filled', played[i] !== undefined);
      });
      root.dataset.melody = played.join('');
    };

    for (const key of root.querySelectorAll('.pk-melody-key')) {
      key.addEventListener('click', () => {
        const note = key.dataset.note;
        if (!KEYS.includes(note)) return;
        chime(note);
        key.classList.add('struck');
        setTimeout(() => key.classList.remove('struck'), 200);
        if (played.length >= slots.length) played.length = 0;
        played.push(note);
        paint();
      });
    }

    root.querySelector('.pk-melody-undo')?.addEventListener('click', () => {
      played.pop();
      paint();
    });

    paint();
  },

  check(cfg, root) {
    return String(root.dataset.melody ?? '') === melody(cfg).join('');
  },
};
