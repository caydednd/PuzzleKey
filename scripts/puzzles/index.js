import { PinPuzzle } from './pin.js';
import { SwitchPuzzle } from './switch.js';
import { CryptexPuzzle } from './cryptex.js';
import { ImagePuzzle } from './image.js';

export const PUZZLE_TYPES = {
  pin: PinPuzzle,
  switch: SwitchPuzzle,
  cryptex: CryptexPuzzle,
  image: ImagePuzzle,
};

/** Locks saved before the dial cryptex replaced the number cipher. */
const RENAMED = { crypttex: 'cryptex' };

export function getType(type) {
  return PUZZLE_TYPES[RENAMED[type] ?? type] ?? PinPuzzle;
}

export { PinPuzzle, SwitchPuzzle, CryptexPuzzle, ImagePuzzle };
