import { CONFIG } from '../config.ts';
import type { InputAction } from '../contracts.ts';

export interface SwipeReader {
  down(id: number, x: number, y: number): void;
  move(id: number, x: number, y: number): void;
  up(id: number): void;
}

/**
 * Dispara durante o movimento. Um gesto longo na mesma direção vale uma vez só:
 * a origem acompanha o dedo, e só uma direção nova dispara outra ação no mesmo toque.
 */
export function createSwipeReader(emit: (action: InputAction) => void): SwipeReader {
  let finger: number | null = null;
  let originX = 0;
  let originY = 0;
  let last: InputAction | null = null;

  return {
    down(id, x, y) {
      // O dedo mais recente assume: quem joga com dois polegares não perde comando.
      finger = id;
      originX = x;
      originY = y;
      last = null;
    },

    move(id, x, y) {
      if (id !== finger) return;
      const dx = x - originX;
      const dy = y - originY;
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const direction: InputAction = horizontal ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'roll' : 'jump';
      const sameDirection = direction === last;
      if (!sameDirection && Math.max(Math.abs(dx), Math.abs(dy)) < CONFIG.input.swipePx) return;
      originX = x;
      originY = y;
      if (sameDirection) return;
      last = direction;
      emit(direction);
    },

    up(id) {
      if (id === finger) finger = null;
    },
  };
}

const KEYS: Partial<Record<string, InputAction>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'jump',
  ArrowDown: 'roll',
  Space: 'skate',
};

export function listenInput(target: HTMLElement, emit: (action: InputAction) => void): void {
  const reader = createSwipeReader(emit);
  target.addEventListener('pointerdown', (e) => reader.down(e.pointerId, e.clientX, e.clientY));
  target.addEventListener('pointermove', (e) => reader.move(e.pointerId, e.clientX, e.clientY));
  target.addEventListener('pointerup', (e) => reader.up(e.pointerId));
  target.addEventListener('pointercancel', (e) => reader.up(e.pointerId));
  window.addEventListener('keydown', (e) => {
    const action = KEYS[e.code];
    if (!action) return;
    e.preventDefault();
    if (!e.repeat) emit(action);
  });
}
