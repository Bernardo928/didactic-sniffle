import { expect, test } from 'vitest';
import type { InputAction } from '../../src/contracts.ts';
import { createSwipeReader } from '../../src/input/gestures.ts';

type Point = readonly [x: number, y: number];

/** Percorre os pontos em passos de 4 px, como um dedo de verdade. */
function swipe(...points: Point[]): InputAction[] {
  const actions: InputAction[] = [];
  const reader = createSwipeReader((action) => actions.push(action));
  let [x, y] = points[0]!;
  reader.down(1, x, y);
  for (const [toX, toY] of points.slice(1)) {
    const steps = Math.max(1, Math.ceil(Math.hypot(toX - x, toY - y) / 4));
    const [fromX, fromY] = [x, y];
    for (let i = 1; i <= steps; i++) {
      x = fromX + ((toX - fromX) * i) / steps;
      y = fromY + ((toY - fromY) * i) / steps;
      reader.move(1, x, y);
    }
  }
  return actions;
}

test('cada direção vira a ação certa, sem soltar o dedo', () => {
  expect(swipe([100, 100], [140, 100])).toEqual(['right']);
  expect(swipe([100, 100], [60, 100])).toEqual(['left']);
  expect(swipe([100, 100], [100, 60])).toEqual(['jump']);
  expect(swipe([100, 100], [100, 140])).toEqual(['roll']);
});

test('gesto curto não faz nada', () => {
  expect(swipe([100, 100], [120, 100])).toEqual([]);
});

test('gesto longo na mesma direção vale uma vez só', () => {
  expect(swipe([20, 100], [380, 100])).toEqual(['right']);
});

test('na diagonal vence o eixo maior', () => {
  expect(swipe([100, 100], [160, 70])).toEqual(['right']);
  expect(swipe([100, 100], [130, 40])).toEqual(['jump']);
});

test('gesto longo e levemente torto não dispara o outro eixo', () => {
  expect(swipe([20, 100], [380, 190])).toEqual(['right']);
});

test('um toque encadeia gestos', () => {
  expect(swipe([100, 200], [160, 200], [160, 140])).toEqual(['right', 'jump']);
  expect(swipe([100, 100], [200, 100], [170, 100])).toEqual(['right', 'left']);
});

test('o segundo dedo assume sem esperar o primeiro soltar', () => {
  const actions: InputAction[] = [];
  const reader = createSwipeReader((action) => actions.push(action));
  reader.down(1, 100, 100);
  reader.move(1, 140, 100);
  reader.down(2, 300, 300);
  reader.move(2, 300, 260);
  reader.move(1, 100, 100);
  reader.up(1);
  reader.move(2, 260, 260);
  expect(actions).toEqual(['right', 'jump', 'left']);
});

test('depois de soltar, mover não dispara', () => {
  const actions: InputAction[] = [];
  const reader = createSwipeReader((action) => actions.push(action));
  reader.down(1, 100, 100);
  reader.up(1);
  reader.move(1, 200, 100);
  expect(actions).toEqual([]);
});
