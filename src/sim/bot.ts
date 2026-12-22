import type { InputAction, SimState } from '../contracts.ts';
import { createRandom } from './random.ts';

export type Bot = (state: Readonly<SimState>) => InputAction | null;

/** Fase 0: passeia pelas pistas. Na Fase 1 passa a enxergar os obstáculos. */
export function createBot(seed: number): Bot {
  const random = createRandom(seed);
  let nextMove = 0.5;
  return (state) => {
    if (state.time < nextMove) return null;
    nextMove = state.time + 0.5 + random() * 1.5;
    if (state.player.lane === -1) return 'right';
    if (state.player.lane === 1) return 'left';
    return random() < 0.5 ? 'left' : 'right';
  };
}
