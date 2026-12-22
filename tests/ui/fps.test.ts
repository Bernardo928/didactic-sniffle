import { expect, test } from 'vitest';
import { createFpsMeter } from '../../src/ui/fps.ts';

test('mede quadros por segundo reais', () => {
  const measure = createFpsMeter();
  let fps = 0;
  for (let i = 0; i < 120; i++) fps = measure(1 / 60);
  expect(fps).toBeCloseTo(60, 3);
});

test('um quadro curto isolado não infla o número', () => {
  const measure = createFpsMeter();
  let fps = 0;
  for (let i = 0; i < 60; i++) fps = measure(i % 2 === 0 ? 0.001 : 0.0323);
  expect(fps).toBeLessThan(65);
  expect(fps).toBeGreaterThan(55);
});

test('mostra zero enquanto não mediu', () => {
  expect(createFpsMeter()(0.016)).toBe(0);
});
