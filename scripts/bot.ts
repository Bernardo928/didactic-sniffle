import { CONFIG } from '../src/config.ts';
import { createBot } from '../src/sim/bot.ts';
import { createSimulation } from '../src/sim/simulation.ts';
import { startGame } from './browser.ts';

const SEEDS = 100;
const GOAL = 1000;
const MAX_TIME = 120;
const BROWSER_SEEDS = [1, 2, 3];
const BROWSER_SECONDS = 5;

/** Corridas rápidas, só com a simulação. */
function simulate(seed: number): number {
  const sim = createSimulation();
  sim.reset({
    seed,
    multiplier: 1,
    skates: CONFIG.skate.startCount,
    powerUpDuration: { ...CONFIG.powerUps.duration },
  });
  const bot = createBot(seed);
  sim.start();
  while (sim.state.phase === 'running' && sim.state.distance < GOAL && sim.state.time < MAX_TIME) {
    const action = bot(sim.state);
    if (action) sim.input(action);
    sim.step(CONFIG.step);
  }
  return sim.state.distance;
}

const distances = Array.from({ length: SEEDS }, (_, i) => simulate(i + 1)).sort((a, b) => a - b);
const survivors = distances.filter((d) => d >= GOAL).length;
console.log(
  `Simulação: ${survivors}/${SEEDS} sementes chegaram a ${GOAL} m. ` +
    `Pior: ${Math.floor(distances[0]!)} m. Mediana: ${Math.floor(distances[SEEDS / 2]!)} m.`,
);

/** Corridas no jogo completo, para pegar erros de render e interface. */
const game = await startGame();
let errorCount = 0;
try {
  await Promise.all(
    BROWSER_SEEDS.map(async (seed) => {
      const { page, errors } = await game.open({ seed, bot: 1 });
      await page.waitForTimeout(BROWSER_SECONDS * 1000);
      const result = await page.evaluate(() => ({
        distance: window.__game!.state.distance,
        frames: window.__game!.stats.frames,
      }));
      console.log(
        `Navegador, semente ${seed}: ${Math.floor(result.distance)} m, ${result.frames} quadros, ${errors.length} erros`,
      );
      for (const error of errors) console.error(`  ${error}`);
      errorCount += errors.length;
      await page.close();
    }),
  );
} finally {
  await game.close();
}
process.exitCode = errorCount > 0 ? 1 : 0;
