import { CONFIG } from './config.ts';

/**
 * Converte tempo de tela em passos fixos de simulação.
 * A função devolvida recebe a duração do quadro e responde com o alpha da interpolação.
 */
export function createFixedLoop(step: () => void): (frameDt: number) => number {
  let accumulated = 0;
  return (frameDt) => {
    accumulated += Math.min(frameDt, CONFIG.maxFrame);
    while (accumulated >= CONFIG.step) {
      step();
      accumulated -= CONFIG.step;
    }
    return accumulated / CONFIG.step;
  };
}
