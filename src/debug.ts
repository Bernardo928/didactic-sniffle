import type { BiomeId, SimState } from './contracts.ts';
import type { FrameStats } from './ui/hud.ts';

/** `?seed=7&bot=1&t=20&biome=trilhos`. `pause=1` congela no instante t, para prints repetíveis. */
export interface DebugOptions {
  seed: number | null;
  bot: boolean;
  time: number;
  biome: BiomeId | null;
  paused: boolean;
}

export interface DebugHandle {
  readonly state: Readonly<SimState>;
  readonly stats: Readonly<FrameStats> & { readonly frames: number };
  pause(): void;
}

declare global {
  interface Window {
    __game?: DebugHandle;
  }
}

export function parseDebug(search: string): DebugOptions {
  const params = new URLSearchParams(search);
  const seed = Number(params.get('seed') ?? NaN);
  const time = Number(params.get('t') ?? 0);
  const biome = params.get('biome');
  return {
    seed: Number.isFinite(seed) ? seed : null,
    bot: params.get('bot') === '1',
    time: Number.isFinite(time) ? Math.max(0, time) : 0,
    biome: biome === 'trilhos' || biome === 'metro' ? biome : null,
    paused: params.get('pause') === '1',
  };
}
