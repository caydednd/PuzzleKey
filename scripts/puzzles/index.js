import { PinPuzzle } from './pin.js';
import { SwitchPuzzle } from './switch.js';
import { CrypttexPuzzle } from './crypttex.js';
import { ImagePuzzle } from './image.js';

export const PUZZLE_TYPES = {
  pin: PinPuzzle,
  switch: SwitchPuzzle,
  crypttex: CrypttexPuzzle,
  image: ImagePuzzle,
};

export function getType(type) {
  return PUZZLE_TYPES[type] ?? PinPuzzle;
}

export { PinPuzzle, SwitchPuzzle, CrypttexPuzzle, ImagePuzzle };
