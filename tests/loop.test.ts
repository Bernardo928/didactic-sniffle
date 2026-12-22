import { expect, test } from 'vitest';
import { CONFIG } from '../src/config.ts';
import { createFixedLoop } from '../src/loop.ts';

function simulate(hz: number, seconds: number): number {
  let steps = 0;
  const advance = createFixedLoop(() => steps++);
  for (let i = 0; i < hz * seconds; i++) advance(1 / hz);
  return steps;
}

test('a velocidade do jogo é a mesma em 60, 120 e 144 Hz', () => {
  for (const hz of [60, 120, 144]) expect(Math.abs(simulate(hz, 10) - 1200)).toBeLessThanOrEqual(1);
});

test('alpha é a fração do passo que sobrou', () => {
  const advance = createFixedLoop(() => {});
  expect(advance(CONFIG.step * 2.25)).toBeCloseTo(0.25, 6);
  expect(advance(CONFIG.step * 0.5)).toBeCloseTo(0.75, 6);
});

test('uma travada longa não acelera o jogo', () => {
  let steps = 0;
  createFixedLoop(() => steps++)(5);
  expect(steps * CONFIG.step).toBeLessThanOrEqual(CONFIG.maxFrame + CONFIG.step);
});
