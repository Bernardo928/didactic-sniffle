import type { GameSystem } from '../contracts.ts';

export interface FrameStats {
  fps: number;
  drawCalls: number;
  triangles: number;
}

const REFRESH = 0.5;

/** Fase 0: contador de fps e distância, para medir o celular de verdade. */
export function createHud(element: HTMLElement, stats: Readonly<FrameStats>): GameSystem {
  let sinceRefresh = REFRESH;
  return {
    async init() {},
    update(state, _events, _alpha, frameDt) {
      sinceRefresh += frameDt;
      if (sinceRefresh < REFRESH) return;
      sinceRefresh = 0;
      element.textContent = `${Math.round(stats.fps)} fps\n${Math.floor(state.distance)} m`;
    },
    setPaused() {},
    dispose() {
      element.textContent = '';
    },
  };
}
