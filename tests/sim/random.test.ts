import { expect, test } from 'vitest';
import { createRandom } from '../../src/sim/random.ts';

const take = (seed: number, n: number): number[] => {
  const random = createRandom(seed);
  return Array.from({ length: n }, () => random());
};

test('a mesma semente gera a mesma sequência', () => {
  expect(take(7, 50)).toEqual(take(7, 50));
});

test('sementes vizinhas geram sequências diferentes', () => {
  expect(take(7, 5)).not.toEqual(take(8, 5));
});

test('os valores ficam em [0, 1) e bem espalhados', () => {
  const values = take(1, 10_000);
  expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...values)).toBeLessThan(1);
  expect(values.reduce((a, b) => a + b) / values.length).toBeCloseTo(0.5, 1);
});
