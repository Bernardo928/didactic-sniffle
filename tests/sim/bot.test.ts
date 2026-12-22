import { expect, test } from 'vitest';
import { CONFIG } from '../../src/config.ts';
import { createBot } from '../../src/sim/bot.ts';
import { createSimulation } from '../../src/sim/simulation.ts';

function play(seed: number, seconds: number) {
  const sim = createSimulation();
  sim.reset({ seed, multiplier: 1, skates: 3, powerUpDuration: { ...CONFIG.powerUps.duration } });
  const bot = createBot(seed);
  sim.start();
  const lanes: number[] = [];
  for (let i = 0; i < seconds / CONFIG.step; i++) {
    const action = bot(sim.state);
    if (action) sim.input(action);
    for (const event of sim.step(CONFIG.step)) if (event.type === 'lane') lanes.push(event.to);
  }
  return lanes;
}

test('o robô visita as três pistas', () => {
  expect(new Set(play(7, 30))).toEqual(new Set([-1, 0, 1]));
});

test('a mesma semente produz a mesma corrida', () => {
  expect(play(7, 30)).toEqual(play(7, 30));
  expect(play(7, 30)).not.toEqual(play(8, 30));
});
