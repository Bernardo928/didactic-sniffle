import { CONFIG } from '../config.ts';
import type { GameEvent, InputAction, Lane, RunOptions, SimState, Simulation } from '../contracts.ts';

function initialState(options: RunOptions): SimState {
  return {
    phase: 'ready',
    time: 0,
    distance: 0,
    score: 0,
    coins: 0,
    multiplier: options.multiplier,
    biome: 'trilhos',
    player: {
      lane: 0,
      x: 0, y: 0, z: 0,
      prevX: 0, prevY: 0, prevZ: 0,
      velocityY: 0,
      speed: CONFIG.speed.start,
      action: 'run',
      actionTime: 0,
      grounded: true,
      surfaceY: 0,
      skateTime: 0,
      invulnerableTime: 0,
    },
    chaseGap: 1,
    powerUps: { ima: 0, mola: 0, pingado: 0, pipa: 0 },
    skates: options.skates,
    entities: [],
  };
}

/** Fase 0: só corrida e troca de pista. Pulo, colisão e geração da pista entram na Fase 1. */
export function createSimulation(): Simulation {
  let state = initialState({
    seed: 0,
    multiplier: 1,
    skates: CONFIG.skate.startCount,
    powerUpDuration: CONFIG.powerUps.duration,
  });
  let laneFromX = 0;
  let laneTime: number = CONFIG.lane.changeTime;
  /** Eventos gerados entre passos esperam aqui; as duas listas se alternam para não alocar. */
  let pending: GameEvent[] = [];
  let delivered: GameEvent[] = [];

  function changeLane(direction: -1 | 1): void {
    const { player } = state;
    const from = player.lane;
    const to = from + direction;
    if (to < -1 || to > 1) return;
    player.lane = to as Lane;
    laneFromX = player.x;
    laneTime = 0;
    pending.push({ type: 'lane', from, to: player.lane });
  }

  return {
    get state() {
      return state;
    },

    reset(options) {
      state = initialState(options);
      laneFromX = 0;
      laneTime = CONFIG.lane.changeTime;
      pending.length = 0;
      delivered.length = 0;
    },

    start() {
      if (state.phase !== 'ready') return;
      state.phase = 'running';
      pending.push({ type: 'start' });
    },

    input(action: InputAction) {
      if (state.phase !== 'running') return;
      if (action === 'left') changeLane(-1);
      else if (action === 'right') changeLane(1);
    },

    step(dt) {
      if (state.phase === 'running') {
        const { player } = state;
        player.prevX = player.x;
        player.prevY = player.y;
        player.prevZ = player.z;

        state.time += dt;
        player.actionTime += dt;
        player.speed = Math.min(CONFIG.speed.max, CONFIG.speed.start + CONFIG.speed.gainPerSecond * state.time);
        player.z += player.speed * dt;

        laneTime = Math.min(CONFIG.lane.changeTime, laneTime + dt);
        const t = laneTime / CONFIG.lane.changeTime;
        const target = player.lane * CONFIG.lane.width;
        player.x = t >= 1 ? target : laneFromX + (target - laneFromX) * t * t * (3 - 2 * t);

        state.distance = player.z;
        state.score = Math.floor(state.distance * state.multiplier) + state.coins;
      }

      [pending, delivered] = [delivered, pending];
      pending.length = 0;
      return delivered;
    },
  };
}
