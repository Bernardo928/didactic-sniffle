import { beforeEach, describe, expect, test } from 'vitest';
import { CONFIG } from '../../src/config.ts';
import type { GameEvent, RunOptions, Simulation } from '../../src/contracts.ts';
import { createSimulation } from '../../src/sim/simulation.ts';

const options: RunOptions = {
  seed: 7,
  multiplier: 1,
  skates: 3,
  powerUpDuration: { ...CONFIG.powerUps.duration },
};

let sim: Simulation;

function run(seconds: number): GameEvent[] {
  const events: GameEvent[] = [];
  const steps = Math.round(seconds / CONFIG.step);
  for (let i = 0; i < steps; i++) events.push(...sim.step(CONFIG.step));
  return events;
}

beforeEach(() => {
  sim = createSimulation();
  sim.reset(options);
});

describe('ritmo', () => {
  test('não anda antes de começar', () => {
    run(1);
    expect(sim.state.phase).toBe('ready');
    expect(sim.state.distance).toBe(0);
  });

  test('avisa o início uma única vez', () => {
    sim.start();
    sim.start();
    expect(run(1).filter((e) => e.type === 'start')).toHaveLength(1);
  });

  test('começa em 14 m/s e ganha 0,10 m/s por segundo', () => {
    sim.start();
    run(10);
    expect(sim.state.player.speed).toBeCloseTo(15, 3);
    expect(sim.state.distance).toBeCloseTo(145, 0);
  });

  test('nunca passa de 32 m/s', () => {
    sim.start();
    run(200);
    expect(sim.state.player.speed).toBe(32);
  });
});

describe('troca de pista', () => {
  test('chega à pista da direita em 0,16 s e emite o evento', () => {
    sim.start();
    sim.input('right');
    const events = run(CONFIG.lane.changeTime + CONFIG.step);
    expect(sim.state.player.x).toBe(2.4);
    expect(sim.state.player.lane).toBe(1);
    expect(events).toContainEqual({ type: 'lane', from: 0, to: 1 });
  });

  test('ainda está no caminho na metade do tempo', () => {
    sim.start();
    sim.input('left');
    run(CONFIG.lane.changeTime / 2);
    expect(sim.state.player.x).toBeLessThan(-0.5);
    expect(sim.state.player.x).toBeGreaterThan(-2);
  });

  test('não sai da última pista', () => {
    sim.start();
    sim.input('right');
    run(0.5);
    sim.input('right');
    const events = run(0.5);
    expect(sim.state.player.x).toBe(2.4);
    expect(events).toHaveLength(0);
  });

  test('dois comandos rápidos atravessam as três pistas', () => {
    sim.start();
    sim.input('left');
    run(0.5);
    sim.input('right');
    run(0.05);
    sim.input('right');
    run(0.5);
    expect(sim.state.player.x).toBe(2.4);
  });

  test('inverter no meio do caminho não teleporta', () => {
    sim.start();
    sim.input('right');
    run(0.08);
    const before = sim.state.player.x;
    sim.input('left');
    sim.step(CONFIG.step);
    expect(Math.abs(sim.state.player.x - before)).toBeLessThan(0.3);
    run(0.5);
    expect(sim.state.player.x).toBe(0);
  });

  test('ignora comandos antes de começar', () => {
    sim.input('right');
    sim.start();
    run(0.5);
    expect(sim.state.player.lane).toBe(0);
  });
});

test('reset devolve tudo ao início', () => {
  sim.start();
  sim.input('right');
  run(3);
  sim.reset({ ...options, multiplier: 4 });
  expect(sim.state).toMatchObject({ phase: 'ready', time: 0, distance: 0, score: 0, multiplier: 4 });
  expect(sim.state.player).toMatchObject({ lane: 0, x: 0, prevX: 0, z: 0, prevZ: 0, speed: 14 });
});

test('a pontuação é a distância vezes o multiplicador', () => {
  sim.reset({ ...options, multiplier: 3 });
  sim.start();
  run(5);
  expect(sim.state.score).toBe(Math.floor(sim.state.distance * 3));
});
