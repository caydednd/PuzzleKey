import { PinPuzzle } from './pin.js';
import { SwitchPuzzle } from './switch.js';
import { CryptexPuzzle } from './cryptex.js';
import { ImagePuzzle } from './image.js';
import { ClozePuzzle } from './cloze.js';
import { SymbolsPuzzle } from './symbols.js';
import { RotatePuzzle } from './rotate.js';
import { SlidePuzzle } from './slide.js';
import { RingsPuzzle } from './rings.js';
import { MatchPuzzle } from './match.js';
import { NonogramPuzzle } from './nonogram.js';
import { MelodyPuzzle } from './melody.js';

export const PUZZLE_TYPES = {
  pin: PinPuzzle,
  switch: SwitchPuzzle,
  cryptex: CryptexPuzzle,
  image: ImagePuzzle,
  cloze: ClozePuzzle,
  symbols: SymbolsPuzzle,
  rotate: RotatePuzzle,
  slide: SlidePuzzle,
  rings: RingsPuzzle,
  match: MatchPuzzle,
  nonogram: NonogramPuzzle,
  melody: MelodyPuzzle,
};

/** Locks saved before the dial cryptex replaced the number cipher. */
const RENAMED = { crypttex: 'cryptex' };

export function getType(type) {
  return PUZZLE_TYPES[RENAMED[type] ?? type] ?? PinPuzzle;
}

export {
  PinPuzzle,
  SwitchPuzzle,
  CryptexPuzzle,
  ImagePuzzle,
  ClozePuzzle,
  SymbolsPuzzle,
  RotatePuzzle,
  SlidePuzzle,
  RingsPuzzle,
  MatchPuzzle,
  NonogramPuzzle,
  MelodyPuzzle,
};
